// Who is allowed to join which room?
// For now we DENY everything (secure by default).
// When the Workspaces module is built, these will check membership in MongoDB, e.g.:
//   return Workspace.exists({ _id: workspaceId, 'members.user': userId });

export async function canJoinWorkspace(_userId, _workspaceId) {
  return false;
}

export async function canJoinBoard(_userId, _boardId) {
  return false;
}
