"""Deterministic Optimization Engine (OR-Tools / 2-Opt TSP Route Optimizer)."""
import logging
from typing import List, Tuple
from ortools.constraint_solver import pywrapcp, routing_enums_pb2

from app.schemas.itinerary import ItineraryActivity
from app.services.external.osrm import haversine_distance_meters

logger = logging.getLogger("tripmind.optimization_engine")


class DeterministicOptimizationEngine:
    """Optimizes stop sequencing within a day to minimize transit travel distance and duration."""

    @staticmethod
    def optimize_day_stops(
        activities: List[ItineraryActivity],
        depot_coords: Tuple[float, float]
    ) -> List[ItineraryActivity]:
        """Sequence activities using Traveling Salesperson Optimization (Google OR-Tools)."""
        n = len(activities)
        if n <= 2:
            return activities

        # Build coordinate list: index 0 is depot (hotel/city center), indices 1..n are activities
        coords = [depot_coords] + [(a.location.lat, a.location.lng) for a in activities]
        total_nodes = len(coords)

        # Build integer distance matrix (meters)
        distance_matrix = []
        for i in range(total_nodes):
            row = []
            for j in range(total_nodes):
                if i == j:
                    row.append(0)
                else:
                    dist = haversine_distance_meters(
                        coords[i][0], coords[i][1],
                        coords[j][0], coords[j][1]
                    )
                    row.append(int(dist * 1.3))  # Winding factor
            distance_matrix.append(row)

        try:
            # Create OR-Tools routing index manager and routing model
            manager = pywrapcp.RoutingIndexManager(total_nodes, 1, 0)
            routing = pywrapcp.RoutingModel(manager)

            def distance_callback(from_index: int, to_index: int) -> int:
                from_node = manager.IndexToNode(from_index)
                to_node = manager.IndexToNode(to_index)
                return distance_matrix[from_node][to_node]

            transit_callback_index = routing.RegisterTransitCallback(distance_callback)
            routing.SetArcCostEvaluatorOfAllVehicles(transit_callback_index)

            search_parameters = pywrapcp.DefaultRoutingSearchParameters()
            search_parameters.first_solution_strategy = (
                routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
            )
            search_parameters.local_search_metaheuristic = (
                routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
            )
            search_parameters.time_limit.seconds = 1

            solution = routing.SolveWithParameters(search_parameters)

            if solution:
                index = routing.Start(0)
                optimized_order = []
                while not routing.IsEnd(index):
                    node = manager.IndexToNode(index)
                    if node != 0:  # Exclude depot
                        optimized_order.append(node - 1)
                    index = solution.Value(routing.NextVar(index))

                if len(optimized_order) == n:
                    return [activities[idx] for idx in optimized_order]
        except Exception as exc:
            logger.warning("OR-Tools solver exception (%s). Using greedy nearest-neighbor heuristic.", exc)

        # Fallback greedy nearest neighbor
        return DeterministicOptimizationEngine._greedy_sequence(activities, depot_coords)

    @staticmethod
    def _greedy_sequence(
        activities: List[ItineraryActivity],
        depot: Tuple[float, float]
    ) -> List[ItineraryActivity]:
        unvisited = list(activities)
        ordered: List[ItineraryActivity] = []
        curr_lat, curr_lng = depot

        while unvisited:
            best_idx = 0
            best_dist = float("inf")
            for i, a in enumerate(unvisited):
                d = haversine_distance_meters(curr_lat, curr_lng, a.location.lat, a.location.lng)
                if d < best_dist:
                    best_dist = d
                    best_idx = i
            chosen = unvisited.pop(best_idx)
            ordered.append(chosen)
            curr_lat, curr_lng = chosen.location.lat, chosen.location.lng

        return ordered

