# Neon Reaction (Reddit Devvit Webview Hackathon)

A daily Rube Goldberg physics puzzle built entirely natively for Reddit using the new Devvit Webview API.

## Overview
Most Reddit mini-games are simple clickers or text-based quizzes. This project pushes the limits of the new Devvit Webview API to create a game that feels like a premium native application, combining deep physics mechanics with the classic addictive "daily puzzle" format.

Every 24 hours, the Reddit Redis backend serves a new puzzle configuration (a ball drop location, a target, and a set of unique obstacles like spinning windmills). Players must drag and drop neon ramps to construct a perfect path to bounce the ball into the target. Because players have complete freedom to place ramps anywhere, there are infinite ways to solve the daily puzzle. When they win, their victory is immediately recorded in the global Redis database to track total solves.

## Architecture
This project is built using a modern full-stack web architecture integrated directly into Reddit.

### Frontend (Webview)
- **Phaser 3:** Used for the core game rendering engine and UI.
- **Matter.js:** A 2D rigid-body physics engine integrated into Phaser to handle gravity, collisions, restitution (bounciness), and spinning constraints.
- **Aesthetics:** The cyberpunk neon look is achieved purely through code using additive blending, custom graphics primitives, and particle emitters, rather than relying on external image assets.

### Backend (Devvit)
- **Devvit API:** The core Reddit developer platform.
- **Hono:** Used for API routing to create endpoints that the webview fetches from.
- **Redis:** The Devvit built-in Redis database dynamically serves the daily level configuration and securely records global victory counts.

## Technical Challenges Overcome
Integrating a full 2D physics engine inside a Reddit Webview presented several challenges:
- **Responsive Scaling:** Ensuring the Phaser canvas scales perfectly across different devices and mobile screens without cropping out UI elements (solved using Phaser.Scale.FIT).
- **Data Synchronization:** Ensuring smooth communication between the Phaser frontend and the Devvit Hono backend required strict TypeScript typing to prevent data mismatches when loading the complex puzzle configurations.

## Future Roadmap
In the future, the goal is to allow players to save their exact ramp coordinates to the Redis database when they win. This would allow the game to dynamically render a "ghost" replay of the craziest, most highly-upvoted Rube Goldberg machine built by the community that day.

## Built With
- Devvit
- TypeScript
- Phaser 3
- Matter.js
- Redis
- Hono
