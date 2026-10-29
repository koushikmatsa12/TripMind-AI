"""Expense Split and Debt Simplification Agent."""
import logging
from typing import Dict, List, Optional
from urllib.parse import quote

from app.schemas.split import DebtSettlement, GroupSplitLedger, MemberBalance

logger = logging.getLogger("tripmind.agent.expense_split")


class ExpenseSplitAgent:
    """Computes group expense shares, balances, and minimal settlement transactions."""

    def compute_settlements(
        self,
        trip_id: str,
        currency: str,
        members: List[dict],
        expenses: List[dict]
    ) -> GroupSplitLedger:
        # Build member map
        member_map: Dict[str, str] = {}
        for m in members:
            uid = str(m.get("user_id") or m.get("_id") or m.get("id"))
            uname = m.get("full_name") or m.get("username") or "Traveler"
            member_map[uid] = uname

        # Ensure all members have initial balance records
        balances: Dict[str, MemberBalance] = {
            uid: MemberBalance(user_id=uid, user_name=uname, total_paid=0.0, total_owed=0.0, net_balance=0.0)
            for uid, uname in member_map.items()
        }

        total_spending = 0.0

        for exp in expenses:
            amount = float(exp.get("amount", 0.0))
            if amount <= 0:
                continue

            total_spending += amount
            payer_id = str(exp.get("user_id"))
            payer_name = exp.get("user_name") or member_map.get(payer_id, "Unknown Payer")

            if payer_id not in balances:
                balances[payer_id] = MemberBalance(
                    user_id=payer_id,
                    user_name=payer_name,
                    total_paid=0.0,
                    total_owed=0.0,
                    net_balance=0.0
                )

            balances[payer_id].total_paid = round(balances[payer_id].total_paid + amount, 2)

            # Determine split recipients (default to all active group members)
            split_recipients = exp.get("split_among")
            if not split_recipients or len(split_recipients) == 0:
                split_recipients = list(balances.keys())

            share = round(amount / max(1, len(split_recipients)), 2)
            for r_id in split_recipients:
                if r_id not in balances:
                    balances[r_id] = MemberBalance(
                        user_id=r_id,
                        user_name=member_map.get(r_id, "Traveler"),
                        total_paid=0.0,
                        total_owed=0.0,
                        net_balance=0.0
                    )
                balances[r_id].total_owed = round(balances[r_id].total_owed + share, 2)

        # Compute net balances
        for b in balances.values():
            b.net_balance = round(b.total_paid - b.total_owed, 2)

        # Greedy Minimal Cash Flow settlement algorithm
        creditors: List[dict] = []  # net_balance > 0.01
        debtors: List[dict] = []    # net_balance < -0.01

        for b in balances.values():
            if b.net_balance > 0.01:
                creditors.append({"id": b.user_id, "name": b.user_name, "amount": b.net_balance})
            elif b.net_balance < -0.01:
                debtors.append({"id": b.user_id, "name": b.user_name, "amount": abs(b.net_balance)})

        settlements: List[DebtSettlement] = []

        # Sort descending to resolve largest balances first
        creditors.sort(key=lambda x: x["amount"], reverse=True)
        debtors.sort(key=lambda x: x["amount"], reverse=True)

        c_idx = 0
        d_idx = 0

        while c_idx < len(creditors) and d_idx < len(debtors):
            c = creditors[c_idx]
            d = debtors[d_idx]

            settle_amount = round(min(c["amount"], d["amount"]), 2)
            if settle_amount > 0.01:
                # Generate UPI deep link for instant settlement if currency is INR
                upi_link = None
                payee_vpa = f"{c['id'][:8]}@upi"  # Demo VPA identifier
                if currency.upper() == "INR":
                    note = quote(f"TripMind Settlement for Trip {trip_id[:8]}")
                    pn = quote(c["name"])
                    upi_link = f"upi://pay?pa={payee_vpa}&pn={pn}&am={settle_amount:.2f}&cu=INR&tn={note}"

                settlements.append(
                    DebtSettlement(
                        from_user_id=d["id"],
                        from_user_name=d["name"],
                        to_user_id=c["id"],
                        to_user_name=c["name"],
                        amount=settle_amount,
                        currency=currency,
                        upi_payee_vpa=payee_vpa,
                        upi_link=upi_link
                    )
                )

            c["amount"] = round(c["amount"] - settle_amount, 2)
            d["amount"] = round(d["amount"] - settle_amount, 2)

            if c["amount"] <= 0.01:
                c_idx += 1
            if d["amount"] <= 0.01:
                d_idx += 1

        return GroupSplitLedger(
            trip_id=trip_id,
            currency=currency,
            total_group_spending=round(total_spending, 2),
            member_balances=balances,
            settlements=settlements
        )

