

\# TaskFlow – Task and Project Management System



\## Project Overview



TaskFlow is a full-stack web application designed to simplify project management, task tracking, workspace organization, and team collaboration. The application enables project managers and team members to organize projects, assign responsibilities, monitor task progress, and manage project activities through an interactive dashboard and drag-and-drop task board.



\## Key Features



\### User Authentication Module



\- User registration and secure login

\- JWT-based authentication

\- Protected application routes

\- User session management

\- Secure logout



\### Workspace Management Module



\- Workspace creation and management

\- Team member management

\- Workspace-based project organization

\- Team member access permissions

\- Collaborative project management



\### Project Management Module



\- Project creation and management

\- Project information updates

\- Project deletion

\- Workspace-based project organization

\- Project progress monitoring

\- Project manager dashboard



\### Task Management Module



\- Task creation, editing, and deletion

\- Task assignment to team members

\- Interactive drag-and-drop task board

\- Task status management

\- To Do, In Progress, and Completed columns

\- Task priority management

\- Task due date management

\- Multiple and custom task labels

\- Task comments

\- Task search and filtering



\### Notification Module



\- In-app notifications

\- Notification display through the dashboard

\- Notification dropdown

\- Notification management

\- Task-related activity updates



\### Dashboard Module



\- Project management dashboard

\- Workspace and project overview

\- Task statistics

\- Task completion monitoring

\- Task status visualization

\- Centralized navigation



\## Technology Stack



| Component | Technology |

| --- | --- |

| Frontend | React.js, Vite, HTML, CSS, JavaScript |

| Backend | Python, Django |

| API Framework | Django REST Framework |

| Database | SQLite |

| Authentication | JWT, Simple JWT |

| ORM | Django ORM |

| API | REST API |

| Package Management | pip, npm |

| Version Control | Git, GitHub |

| Development Environment | Visual Studio Code |



\## System Architecture



React Frontend → REST API → Django Backend → SQLite Database



The React frontend communicates with the Django backend through REST API endpoints. Django processes application requests, validates authentication and permissions, and performs database operations using the Django ORM.



\## Project Structure



```text



\## Project Structure



```text

TaskFlow/

├── accounts/

│   ├── models.py

│   ├── views.py

│   └── urls.py

├── config/

│   ├── settings.py

│   ├── urls.py

│   ├── asgi.py

│   └── wsgi.py

├── dashboard/

├── notifications/

├── projects/

├── tasks/

│   ├── models.py

│   ├── serializers.py

│   ├── views.py

│   ├── urls.py

│   └── migrations/

├── workspaces/

├── frontend/

│   ├── public/

│   ├── src/

│   │   ├── assets/

│   │   ├── App.jsx

│   │   ├── Home.jsx

│   │   ├── Register.jsx

│   │   ├── Dashboard.jsx

│   │   ├── Workspaces.jsx

│   │   ├── Projects.jsx

│   │   ├── Tasks.jsx

│   │   ├── Notifications.jsx

│   │   └── main.jsx

│   ├── package.json

│   ├── package-lock.json

│   └── vite.config.js

├── manage.py

├── requirements.txt

├── .gitignore

└── README.md

```







\## Prerequisites



\- Python

\- pip

\- Node.js and npm

\- Git

\- Visual Studio Code

\- Modern web browser



SQLite is included with Python and does not require a separate database server.



\## Installation and Setup



\### 1. Clone the Repository



Open a Windows CMD terminal and execute:



```cmd

git clone https://github.com/jeevasree005-cpu/-TaskFlow.git TaskFlow

cd TaskFlow

```



\### 2. Backend Configuration



Create and activate a Python virtual environment.



```cmd

python -m venv venv

venv\\Scripts\\activate

```



Install the required Python dependencies.



```cmd

pip install -r requirements.txt

```



Configure the required environment variables in a local `.env` file according to `config/settings.py`.



Do not use production credentials or upload the `.env` file to GitHub.



\### 3. Database Configuration



Apply the existing database migrations.



```cmd

python manage.py migrate

```



Django creates the local SQLite database automatically when migrations are applied.



To create an optional Django administrator account:



```cmd

python manage.py createsuperuser

```



\### 4. Start the Backend Server



```cmd

python manage.py runserver

```



Backend URL:



http://127.0.0.1:8000



Django Administration URL:



http://127.0.0.1:8000/admin/



\### 5. Frontend Configuration



Open another CMD terminal inside the TaskFlow project directory.



```cmd

cd frontend

npm ci

npm run dev

```



Default Frontend URL:



http://localhost:5173



Use the URL displayed in the terminal if Vite assigns a different port.



\## Demonstration Workflow



1\. Register a new user account.

2\. Log in using registered credentials.

3\. Access the project management dashboard.

4\. Create a new workspace.

5\. Add team members to the workspace.

6\. Create a project within the workspace.

7\. Create tasks with descriptions and priorities.

8\. Assign tasks to team members.

9\. Set task due dates and labels.

10\. Add comments to tasks.

11\. Move tasks between status columns using drag-and-drop.

12\. Monitor task progress through the dashboard.

13\. View in-app notifications.

14\. Update or delete tasks according to access permissions.

15\. Securely log out of the application.



\## Database Entities



The application uses Django ORM to manage the following primary database entities:



\- Users

\- Workspaces

\- Workspace Members

\- Projects

\- Tasks

\- Task Comments

\- Notifications



Database relationships support workspace-based project organization, task assignment, team collaboration, and notification management.



The repository includes Django database migrations. Private database records are excluded from the repository. New demonstration records can be created through the application interface.



\## REST API Endpoints



| Endpoint | Purpose |

| --- | --- |

| /api/accounts/ | User authentication and account management |

| /api/workspaces/ | Workspace and team management |

| /api/projects/ | Project management |

| /api/tasks/ | Task management |

| /api/notifications/ | Notification management |

| /api/dashboard/ | Dashboard information and statistics |



The application uses standard HTTP methods such as GET, POST, PATCH, and DELETE to perform supported CRUD operations.



\## Drag-and-Drop Task Board



The application provides an interactive task board consisting of three task status columns:



\- To Do

\- In Progress

\- Completed



Users can move task cards between columns using drag-and-drop functionality. Task status changes are communicated to the backend through REST API requests and stored in the database.



\## Notification System



TaskFlow provides an in-app notification system for project and task-related activities.



Users can access notifications through the dashboard notification icon. The notification dropdown can be closed by clicking outside the notification area.



Email notifications can be introduced as a future enhancement.



\## Security



\- JWT-based authentication

\- Password hashing through Django authentication

\- Protected REST API endpoints

\- Workspace and project-based access permissions

\- Environment-based configuration

\- Separation of user and project data through application permissions

\- Sensitive file exclusion through Gitignore



The local SQLite database, environment configuration files, virtual environment, and Node.js dependencies are excluded from the GitHub repository.



\## Testing



Local functional testing has included successful task creation, task retrieval, task status updates, and drag-and-drop task movement.



Additional functional verification covers:



\- User registration and authentication

\- Workspace creation

\- Project management

\- Team member assignment

\- Task editing and deletion

\- Task priorities and labels

\- Task comments

\- Notification management

\- Dashboard functionality

\- Access permission validation



\## Deployment



The application is configured for local development and demonstration.



The frontend and backend run as separate development servers and communicate through REST API requests.



Future cloud deployment can be implemented using AWS EC2, Amazon RDS, Amazon S3, and CloudFront.



\## Future Enhancements



\- Email notification integration

\- Real-time collaboration using WebSockets

\- Advanced project analytics and reporting

\- Automated task deadline reminders

\- Calendar and Gantt chart integration

\- Advanced role-based permission management

\- File attachment support

\- PostgreSQL or MySQL database integration

\- Mobile application support

\- AWS cloud deployment



\## Version Control



Git is used for source code version control, and GitHub is used for project repository management.



GitHub Repository:



https://github.com/jeevasree005-cpu/-TaskFlow



\## Project Status



Completed for local development and demonstration.



\## Developer



Jeevasree



