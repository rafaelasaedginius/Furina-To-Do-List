# Furina-To-Do-List
Mini project using Furina as theme. The app is website based To Do List with many features inside.

## Final Project: Simple To Do List
Disclaimer
This mini-project was developed incrementally over a period of time as part of a structured learning process. While the development occurred in stages and had been documentated as an assignment before. The codebase has been consolidated and uploaded to this repository in its current form for archival and showcase purposes.

Technical Stack
The application is built using a modern full-stack architecture. The Backend is powered by NestJS, utilizing its modular structure to handle server-side logic and API endpoints. The Frontend is developed with React, providing a responsive and dynamic user interface. A core feature of this project is the integration of a simple Multer implementation, which facilitates seamless file uploads and storage management between the client and the server.

## 1. Repository structure
```
├── backend-multer/  
├── frontend-multer/ 
├── docs/           
└── README.md
```
## 2. Backend Setup
```
cd backend-multer
pnpm install
pnpm prisma db push
pnpm prisma generate
```
## 3. Frontend Setup
```
cd frontend-multer
pnpm install

```

### WARNING!!! Never use pnpx on prisma command, because it will issue a version conflict.

## 4. Application System
- Modular Backend: Scalable architecture using NestJS modules and controllers.
- Dynamic UI: Interactive file upload interface built with React hooks.
- File Handling: Efficient multipart/form-data processing via Multer.
- Clean Documentation: Detailed technical docs located in the /docs folder.

Thank you for taking the time to visit this repository. This project serves as a testament to my continuous learning journey in web development, specifically in mastering the integration between NestJS and React.

Best regards,

**Rafaelasaedginius**