# Software Requirement Specification (SRS) - Smart Note Taking App

## 1. Abstract
This project aims to develop a web-based Smart Note Taking Application using the MERN Stack (MongoDB, Express.js, React.js, Node.js).
The system allows users to create, edit, delete, organize, and view notes securely through a web interface. Users can access their notes from any device with internet connectivity.
The application includes essential basic features (note creation, pinning) and advanced organization and visualization features such as Kanban Boards, Calendar Views, interactive Mind Maps, Markdown editing, Speech-to-Text dictation, and productivity Analytics.

## 2. Functional Components of the Project
A user should be able to:
- Register and log in securely to access the system.
- Create new notes with title, markdown content, and speech-to-text dictation.
- Edit existing notes anytime with live markdown preview.
- Delete unwanted notes.
- View all saved notes in a dashboard.
- Search notes using keywords and tags.
- Organize notes using tags, categories, and colors.
- Pin important notes to the top of the dashboard.
- Visualize notes with a Drag-and-Drop Kanban Board.
- View notes on an interactive Calendar.
- Explore connections between notes using a Node-based Mind Map.
- Track productivity via an Analytics Dashboard.
- Log out securely from all devices.
- Admins can manage users, view system activity, monitor shared/public notes, and remove inappropriate content via a dedicated Admin Dashboard.

## 3. Software Requirements

| No   | Requirement                     | Essential / Desirable | Description | Remarks |
| ---- | ------------------------------- | --------------------- | ----------- | ------- |
| RS1  | User Registration & Login       | Essential             | Users must be able to register and log in using valid credentials such as email and password. | Passwords encrypted |
| RS2  | Authentication & Authorization  | Essential             | Secure authentication using JWT tokens. | Token-based auth |
| RS3  | Create Note                     | Essential             | Users can create notes with a title, markdown content, and colors. | Stored in MongoDB |
| RS4  | View Notes                      | Essential             | Users can view all saved notes after logging in. | User-specific notes |
| RS5  | Edit Note                       | Essential             | Users can update note title or content with live preview. | Changes saved instantly |
| RS6  | Delete Note                     | Essential             | Users can delete notes permanently. | Confirmation required |
| RS7  | Search Notes                    | Desirable             | Users can search notes using keywords. | Case-insensitive |
| RS8  | Tag / Category Notes            | Desirable             | Users can categorize notes using tags or labels. | Improves organization |
| RS9  | Responsive UI                   | Essential             | Application should work on desktop and mobile devices. | React responsive design |
| RS10 | Data Storage                    | Essential             | Notes stored securely in MongoDB database. | No data loss |
| RS11 | User Dashboard                  | Essential             | Displays all notes in a structured grid or list layout. | Pinned supported |
| RS12 | Kanban Board                    | Desirable             | Users can drag and drop notes across status columns. | Visual organization |
| RS13 | Calendar View                   | Desirable             | Users can view notes chronologically on a calendar. | Time management |
| RS14 | Mind Map                        | Desirable             | System generates interactive mind maps based on notes/tags. | Cognitive mapping |
| RS15 | Analytics Dashboard             | Desirable             | System displays productivity stats and charts. | Data visualization |
| RS16 | Markdown & Speech-to-Text       | Desirable             | Users can write in Markdown and dictate text. | Accessibility |
| RS17 | Pin Notes                       | Desirable             | Users can pin important notes so they appear at top. | Quick access |
| RS18 | Logout Functionality            | Essential             | Users can log out securely from the system. | Token invalidation |
| RS19 | Error Handling                  | Essential             | Proper error messages displayed for invalid operations. | Toast notifications |
| RS20 | Admin Dashboard                 | Essential             | Admins can manage users, view system activity, and monitor public notes. | Dedicated dashboard |
| RS21 | Content Moderation              | Essential             | Admins can delete any public note containing inappropriate content. | Moderation tools |

## 4. Assumptions
- AS1: Users must have a valid email address to register.
- AS2: Internet connectivity is required to access the application.
- AS3: Users will remember their login credentials.
- AS4: MongoDB Database cluster is available and properly configured.
- AS5: Users enter valid and meaningful note content.
- AS6: The system will be accessed through modern web browsers.
- AS7: JWT tokens are securely generated and stored in local storage.
- AS8: The application is deployed in a secure environment.
