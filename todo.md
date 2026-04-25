# Rwanda WebDev Roadmap - Full-Stack Upgrade TODO

## Phase 1: Full-Stack Upgrade with Database
- [x] Upgrade project from static to full-stack (web-db-user feature)
- [x] Resolve Home.tsx conflict (restore original roadmap content)
- [x] Run database migrations (`pnpm db:push`)
- [x] Update database schema for learning progress and file storage
- [x] Create tRPC procedures for user authentication and data management

## Phase 2: File Storage Integration
- [x] Implement file upload endpoint in tRPC routers
- [x] Create file storage schema in database
- [x] Build file upload UI component (FileUploadDialog)
- [x] Integrate S3 storage helpers for file persistence
- [x] Add file download/preview functionality (FileList component)

## Phase 3: User Dashboard
- [ ] Create user dashboard page with progress tracking
- [ ] Display uploaded learning resources
- [ ] Show learning phase completion status
- [ ] Add file management interface (upload, delete, organize)
- [ ] Implement user profile management
- [ ] Write vitest tests for file storage procedures

## Phase 4: Testing & Deployment
- [ ] Write vitest tests for file storage procedures
- [ ] Test file upload/download functionality
- [ ] Verify authentication flow
- [ ] Test database persistence
- [ ] Create final checkpoint
