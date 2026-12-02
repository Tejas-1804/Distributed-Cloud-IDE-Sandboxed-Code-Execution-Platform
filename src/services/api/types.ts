
/**
 * Future Integration Service Contracts (Phases 2–8)
 *
 * Phase 1 runs entirely in the browser through LocalStorageAdapter.
 *
 * These interfaces define stable boundaries between the React UI /
 * Zustand stores and future transport, authentication, container,
 * terminal, execution, LSP, collaboration, and administration layers.
 *
 * Implementations may use REST, WebSocket, Socket.IO, Docker,
 * WebAssembly, or other transports without requiring UI changes.
 */

import type {
  SupportedLanguage,
  Workspace,
  WorkspaceFile,
} from '../../types/ide';

/* -------------------------------------------------------------------------- */
/* Phase 2: JWT Authentication & User Session                                */
/* -------------------------------------------------------------------------- */

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends AuthCredentials {
  name: string;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
}

export interface AuthTokenResponse {
  token: string;
}

export interface AuthService {
  register(credentials: RegisterCredentials): Promise<AuthSession>;

  login(credentials: AuthCredentials): Promise<AuthSession>;

  logout(): Promise<void>;

  getProfile(): Promise<AuthUser>;

  refreshToken(): Promise<AuthTokenResponse>;
}

/* -------------------------------------------------------------------------- */
/* Phase 3: Docker Container Lifecycle Manager                                */
/* -------------------------------------------------------------------------- */

export type ContainerStatus =
  | 'creating'
  | 'running'
  | 'stopped'
  | 'error'
  | 'removed';

export interface ContainerInfo {
  containerId: string;
  workspaceId: string;
  language: SupportedLanguage;
  status: ContainerStatus;

  /**
   * CPU limit represented as a backend-defined value such as:
   * "0.5", "1", "500m", etc.
   */
  cpuLimit: string;

  memoryLimitMb: number;

  createdAt: string;
}

export interface ContainerService {
  ensureContainer(
    workspaceId: string,
    language: SupportedLanguage,
  ): Promise<ContainerInfo>;

  startContainer(workspaceId: string): Promise<ContainerInfo>;

  stopContainer(workspaceId: string): Promise<ContainerInfo>;

  restartContainer(workspaceId: string): Promise<ContainerInfo>;

  getStatus(workspaceId: string): Promise<ContainerInfo>;

  removeContainer(workspaceId: string): Promise<void>;
}

/* -------------------------------------------------------------------------- */
/* Phase 4: WebSocket Terminal (xterm.js + node-pty + Socket.IO)              */
/* -------------------------------------------------------------------------- */

export interface TerminalSize {
  cols: number;
  rows: number;
}

export type TerminalOutputHandler = (chunk: string) => void;

export interface TerminalSocketService {
  createSession(
    workspaceId: string,
    cols: number,
    rows: number,
  ): Promise<string>;

  sendInput(sessionId: string, data: string): void;

  resize(
    sessionId: string,
    cols: number,
    rows: number,
  ): void;

  closeSession(sessionId: string): void;

  onOutput(
    sessionId: string,
    handler: TerminalOutputHandler,
  ): () => void;
}

/* -------------------------------------------------------------------------- */
/* Phase 5: Sandboxed Code Execution Engine                                  */
/* -------------------------------------------------------------------------- */

export type ExecutionStatus =
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'timeout';

export interface ExecutionRequest {
  workspaceId: string;
  entryFilePath: string;
  language: SupportedLanguage;
  stdin?: string;
}

export interface ExecutionResult {
  executionId: string;
  status: ExecutionStatus;

  /**
   * Null means the process did not produce a normal exit code,
   * for example when execution was terminated or timed out.
   */
  exitCode: number | null;

  stdout: string;
  stderr: string;
  durationMs: number;
}

export interface ExecutionStartResponse {
  executionId: string;
}

export interface ExecutionService {
  run(request: ExecutionRequest): Promise<ExecutionStartResponse>;

  stop(executionId: string): Promise<void>;

  getStatus(executionId: string): Promise<ExecutionResult>;

  getLogs(executionId: string): Promise<string>;
}

/* -------------------------------------------------------------------------- */
/* Phase 6: Language Server Protocol & Yjs Collaboration                      */
/* -------------------------------------------------------------------------- */

export interface LspService {
  connect(
    workspaceId: string,
    language: SupportedLanguage,
  ): Promise<void>;

  disconnect(
    workspaceId: string,
    language: SupportedLanguage,
  ): void;
}

export interface CollaborationUser {
  id: string;
  name: string;
}

export interface CollaborationService {
  joinRoom(
    workspaceId: string,
    fileId: string,
    user: CollaborationUser,
  ): Promise<void>;

  leaveRoom(
    workspaceId: string,
    fileId: string,
  ): void;
}

/* -------------------------------------------------------------------------- */
/* Phase 7: Client-Side WebAssembly Execution Fallback                        */
/* -------------------------------------------------------------------------- */

export interface WasmExecutionResult {
  stdout: string;
  stderr: string;
  durationMs: number;
}

export interface WasmRunnerService {
  supportsLanguage(language: SupportedLanguage): boolean;

  execute(
    code: string,
    language: SupportedLanguage,
  ): Promise<WasmExecutionResult>;
}

/* -------------------------------------------------------------------------- */
/* Phase 8: Platform Administration & Monitoring                              */
/* -------------------------------------------------------------------------- */

export interface PlatformMetrics {
  totalUsers: number;
  activeWorkspaces: number;
  runningContainers: number;
  activeTerminalSessions: number;
  failedExecutions: number;
  uptimeSeconds: number;
}

export interface WorkspaceRemoteSync {
  syncWorkspace(
    workspace: Workspace,
    files: WorkspaceFile[],
  ): Promise<void>;
}
