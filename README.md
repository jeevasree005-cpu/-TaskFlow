

\# TaskFlow – Task and Project Management System



\## Project Overview



TaskFlow is a full-stack web application designed to simplify project management, task tracking, and team collaboration.



\## Technologies Used



\- Frontend: React.js, HTML, CSS, JavaScript

\- Backend: Python, Django, Django REST Framework

\- Database: SQLite

\- Authentication: JWT

\- Version Control: Git and GitHub



\## Key Features



\- User Registration and Login

\- Workspace Management

\- Project Creation and Management

\- Task Creation, Assignment, Update and Deletion

\- Drag-and-Drop Task Board

\- To Do, In Progress and Completed Status

\- Task Priorities, Due Dates and Labels

\- Task Comments

\- Team Member Permissions

\- In-App Notifications

\- Project Management Dashboard

\- Task Search and Filtering



\## Installation and Setup



\### 1. Clone the Repository



```bash

git clone https://github.com/jeevasree005-cpu/-TaskFlow.git

cd ./-TaskFlow

```



\### 2. Backend Setup



```bash

python -m venv venv

venv\\Scripts\\activate

pip install -r requirements.txt

```



Configure the required environment variables in a local `.env` file.



```bash

python manage.py migrate

python manage.py runserver

```



Backend URL: http://127.0.0.1:8000



\### 3. Frontend Setup



Open another terminal.



```bash

cd frontend

npm install

npm run dev

```



Frontend URL: http://localhost:5173



\## Project Architecture



React Frontend → REST API → Django Backend → SQLite Database



\## Security



\- JWT-based authentication

\- Role-based access permissions

\- Protected API endpoints

\- Environment variable configuration



\## Future Enhancements



\- Email notifications

\- Advanced analytics and reporting

\- Cloud deployment

\- PostgreSQL or MySQL integration

\- Real-time team collaboration



\## Developer



G. Jeevasree



\## Project Status



Completed for local development and demonstration.



