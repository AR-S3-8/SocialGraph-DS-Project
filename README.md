# Social Graph

A Data Structures & Algorithms based social network analysis system that
models users and friendships as a graph.\
The project focuses on implementing graph algorithms to analyze and
visualize social network relationships.

------------------------------------------------------------------------

## Features

-   User management (Add / Edit / Delete users)
-   Friendship management
-   Friend list
-   Connection checking between users
-   Shortest path finding
-   Friend recommendation
-   Mutual friends detection
-   Community detection
-   Network statistics
-   User distance analysis
-   Interactive network graph visualization

------------------------------------------------------------------------

## UI Features

-   Dashboard for network overview
-   Interactive graph visualization
-   Zoom and drag support
-   Community visualization
-   User and relationship management interface
-   Network statistics display
-   Graph Playground for exploring and understanding nodes, edges, and
    graph concepts interactively

------------------------------------------------------------------------

## Algorithms & Data Structures

-   Graph
-   Adjacency Matrix
-   Breadth First Search (BFS)
-   Connected Components
-   Bridge Detection Algorithm
-   Shortest Path Algorithm
-   Graph Traversal
-   Friend Recommendation Algorithm

------------------------------------------------------------------------

## Technologies

### Backend

-   Python
-   FastAPI
-   Pydantic
-   Uvicorn
-   JSON Data Storage

### Frontend

-   React
-   TypeScript
-   Vite
-   Tailwind CSS
-   SVG Graph Visualization

------------------------------------------------------------------------

## Installation & Running

### Backend

``` bash
cd Backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

Backend URL:

    http://127.0.0.1:8000 or ...

------------------------------------------------------------------------

### Frontend

``` bash
cd Frontend
npm install
```

If npm installation fails because of dependency conflicts:

``` bash
npm install --legacy-peer-deps
```

Run frontend:

``` bash
npm run dev
```

Frontend URL:

    http://localhost:5173 or ...
