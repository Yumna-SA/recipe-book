
# Recipe Book

A full-stack Recipe Book application built using React, Vite, Node.js, Express and Supabase.

## Features
- View recipes
- Add recipes
- Edit recipes
- Delete recipes
- Search recipes
- Filter by cuisine
- Mark recipes as favourites

## Technologies
- React + Vite
- Node.js
- Express
- Supabase
- Git and GitHub

## Run locally

### Backend
1. Open terminal.
2. Run `cd backend`
3. Run `npm install`
4. Configure backend/.env
5. Run `npm run dev`

### Frontend
1. Open another terminal.
2. Run `cd frontend`
3. Run `npm install`
4. Configure frontend/.env
5. Run `npm run dev`

Frontend: http://localhost:5173

Backend: http://localhost:3000

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/recipes | Get recipes |
| POST | /api/recipes | Add recipe |
| PATCH | /api/recipes/:id | Update recipe |
| DELETE | /api/recipes/:id | Delete recipe |
