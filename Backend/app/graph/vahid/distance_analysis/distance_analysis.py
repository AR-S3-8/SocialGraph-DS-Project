from collections import deque
from typing import Optional

class DistanceAnalysisMixin:
    
    def distance_analysis(self, user_id: int) -> dict[int, Optional[int]]:
        
        if user_id in self.users:
        
            distances= {user_id: 0}
            queue= deque([user_id])
            visited= {user_id}
