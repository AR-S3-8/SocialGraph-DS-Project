/* eslint-disable */

// @ts-nocheck
import { Route as rootRouteImport } from './routes/__root'
import { Route as StatusRouteImport } from './routes/status'
import { Route as IndexRouteImport } from './routes/index'
import { Route as ActionsUserFriendsRouteImport } from './routes/actions/user-friends'
import { Route as ActionsShortestPathRouteImport } from './routes/actions/shortest-path'
import { Route as ActionsNetworkGroupsRouteImport } from './routes/actions/network-groups'
import { Route as ActionsMutualFriendsRouteImport } from './routes/actions/mutual-friends'
import { Route as ActionsFriendSuggestionsRouteImport } from './routes/actions/friend-suggestions'
import { Route as ActionsEditDeleteUserRouteImport } from './routes/actions/edit-delete-user'
import { Route as ActionsDistanceAnalysisRouteImport } from './routes/actions/distance-analysis'
import { Route as ActionsCheckFriendshipRouteImport } from './routes/actions/check-friendship'
import { Route as ActionsAddUserRouteImport } from './routes/actions/add-user'

const StatusRoute = StatusRouteImport.update({
  id: '/status',
  path: '/status',
  getParentRoute: () => rootRouteImport,
} as any)
const IndexRoute = IndexRouteImport.update({
  id: '/',
  path: '/',
  getParentRoute: () => rootRouteImport,
} as any)
const ActionsUserFriendsRoute = ActionsUserFriendsRouteImport.update({
  id: '/actions/user-friends',
  path: '/actions/user-friends',
  getParentRoute: () => rootRouteImport,
} as any)
const ActionsShortestPathRoute = ActionsShortestPathRouteImport.update({
  id: '/actions/shortest-path',
  path: '/actions/shortest-path',
  getParentRoute: () => rootRouteImport,
} as any)
const ActionsNetworkGroupsRoute = ActionsNetworkGroupsRouteImport.update({
  id: '/actions/network-groups',
  path: '/actions/network-groups',
  getParentRoute: () => rootRouteImport,
} as any)
const ActionsMutualFriendsRoute = ActionsMutualFriendsRouteImport.update({
  id: '/actions/mutual-friends',
  path: '/actions/mutual-friends',
  getParentRoute: () => rootRouteImport,
} as any)
const ActionsFriendSuggestionsRoute =
  ActionsFriendSuggestionsRouteImport.update({
    id: '/actions/friend-suggestions',
    path: '/actions/friend-suggestions',
    getParentRoute: () => rootRouteImport,
  } as any)
const ActionsEditDeleteUserRoute = ActionsEditDeleteUserRouteImport.update({
  id: '/actions/edit-delete-user',
  path: '/actions/edit-delete-user',
  getParentRoute: () => rootRouteImport,
} as any)
const ActionsDistanceAnalysisRoute = ActionsDistanceAnalysisRouteImport.update({
  id: '/actions/distance-analysis',
  path: '/actions/distance-analysis',
  getParentRoute: () => rootRouteImport,
} as any)
const ActionsCheckFriendshipRoute = ActionsCheckFriendshipRouteImport.update({
  id: '/actions/check-friendship',
  path: '/actions/check-friendship',
  getParentRoute: () => rootRouteImport,
} as any)
const ActionsAddUserRoute = ActionsAddUserRouteImport.update({
  id: '/actions/add-user',
  path: '/actions/add-user',
  getParentRoute: () => rootRouteImport,
} as any)

export interface FileRoutesByFullPath {
  '/': typeof IndexRoute
  '/status': typeof StatusRoute
  '/actions/add-user': typeof ActionsAddUserRoute
  '/actions/check-friendship': typeof ActionsCheckFriendshipRoute
  '/actions/distance-analysis': typeof ActionsDistanceAnalysisRoute
  '/actions/edit-delete-user': typeof ActionsEditDeleteUserRoute
  '/actions/friend-suggestions': typeof ActionsFriendSuggestionsRoute
  '/actions/mutual-friends': typeof ActionsMutualFriendsRoute
  '/actions/network-groups': typeof ActionsNetworkGroupsRoute
  '/actions/shortest-path': typeof ActionsShortestPathRoute
  '/actions/user-friends': typeof ActionsUserFriendsRoute
}
export interface FileRoutesByTo {
  '/': typeof IndexRoute
  '/status': typeof StatusRoute
  '/actions/add-user': typeof ActionsAddUserRoute
  '/actions/check-friendship': typeof ActionsCheckFriendshipRoute
  '/actions/distance-analysis': typeof ActionsDistanceAnalysisRoute
  '/actions/edit-delete-user': typeof ActionsEditDeleteUserRoute
  '/actions/friend-suggestions': typeof ActionsFriendSuggestionsRoute
  '/actions/mutual-friends': typeof ActionsMutualFriendsRoute
  '/actions/network-groups': typeof ActionsNetworkGroupsRoute
  '/actions/shortest-path': typeof ActionsShortestPathRoute
  '/actions/user-friends': typeof ActionsUserFriendsRoute
}
export interface FileRoutesById {
  __root__: typeof rootRouteImport
  '/': typeof IndexRoute
  '/status': typeof StatusRoute
  '/actions/add-user': typeof ActionsAddUserRoute
  '/actions/check-friendship': typeof ActionsCheckFriendshipRoute
  '/actions/distance-analysis': typeof ActionsDistanceAnalysisRoute
  '/actions/edit-delete-user': typeof ActionsEditDeleteUserRoute
  '/actions/friend-suggestions': typeof ActionsFriendSuggestionsRoute
  '/actions/mutual-friends': typeof ActionsMutualFriendsRoute
  '/actions/network-groups': typeof ActionsNetworkGroupsRoute
  '/actions/shortest-path': typeof ActionsShortestPathRoute
  '/actions/user-friends': typeof ActionsUserFriendsRoute
}
export interface FileRouteTypes {
  fileRoutesByFullPath: FileRoutesByFullPath
  fullPaths:
    | '/'
    | '/status'
    | '/actions/add-user'
    | '/actions/check-friendship'
    | '/actions/distance-analysis'
    | '/actions/edit-delete-user'
    | '/actions/friend-suggestions'
    | '/actions/mutual-friends'
    | '/actions/network-groups'
    | '/actions/shortest-path'
    | '/actions/user-friends'
  fileRoutesByTo: FileRoutesByTo
  to:
    | '/'
    | '/status'
    | '/actions/add-user'
    | '/actions/check-friendship'
    | '/actions/distance-analysis'
    | '/actions/edit-delete-user'
    | '/actions/friend-suggestions'
    | '/actions/mutual-friends'
    | '/actions/network-groups'
    | '/actions/shortest-path'
    | '/actions/user-friends'
  id:
    | '__root__'
    | '/'
    | '/status'
    | '/actions/add-user'
    | '/actions/check-friendship'
    | '/actions/distance-analysis'
    | '/actions/edit-delete-user'
    | '/actions/friend-suggestions'
    | '/actions/mutual-friends'
    | '/actions/network-groups'
    | '/actions/shortest-path'
    | '/actions/user-friends'
  fileRoutesById: FileRoutesById
}
export interface RootRouteChildren {
  IndexRoute: typeof IndexRoute
  StatusRoute: typeof StatusRoute
  ActionsAddUserRoute: typeof ActionsAddUserRoute
  ActionsCheckFriendshipRoute: typeof ActionsCheckFriendshipRoute
  ActionsDistanceAnalysisRoute: typeof ActionsDistanceAnalysisRoute
  ActionsEditDeleteUserRoute: typeof ActionsEditDeleteUserRoute
  ActionsFriendSuggestionsRoute: typeof ActionsFriendSuggestionsRoute
  ActionsMutualFriendsRoute: typeof ActionsMutualFriendsRoute
  ActionsNetworkGroupsRoute: typeof ActionsNetworkGroupsRoute
  ActionsShortestPathRoute: typeof ActionsShortestPathRoute
  ActionsUserFriendsRoute: typeof ActionsUserFriendsRoute
}

declare module '@tanstack/react-router' {
  interface FileRoutesByPath {
    '/status': {
      id: '/status'
      path: '/status'
      fullPath: '/status'
      preLoaderRoute: typeof StatusRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/': {
      id: '/'
      path: '/'
      fullPath: '/'
      preLoaderRoute: typeof IndexRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/actions/user-friends': {
      id: '/actions/user-friends'
      path: '/actions/user-friends'
      fullPath: '/actions/user-friends'
      preLoaderRoute: typeof ActionsUserFriendsRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/actions/shortest-path': {
      id: '/actions/shortest-path'
      path: '/actions/shortest-path'
      fullPath: '/actions/shortest-path'
      preLoaderRoute: typeof ActionsShortestPathRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/actions/network-groups': {
      id: '/actions/network-groups'
      path: '/actions/network-groups'
      fullPath: '/actions/network-groups'
      preLoaderRoute: typeof ActionsNetworkGroupsRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/actions/mutual-friends': {
      id: '/actions/mutual-friends'
      path: '/actions/mutual-friends'
      fullPath: '/actions/mutual-friends'
      preLoaderRoute: typeof ActionsMutualFriendsRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/actions/friend-suggestions': {
      id: '/actions/friend-suggestions'
      path: '/actions/friend-suggestions'
      fullPath: '/actions/friend-suggestions'
      preLoaderRoute: typeof ActionsFriendSuggestionsRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/actions/edit-delete-user': {
      id: '/actions/edit-delete-user'
      path: '/actions/edit-delete-user'
      fullPath: '/actions/edit-delete-user'
      preLoaderRoute: typeof ActionsEditDeleteUserRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/actions/distance-analysis': {
      id: '/actions/distance-analysis'
      path: '/actions/distance-analysis'
      fullPath: '/actions/distance-analysis'
      preLoaderRoute: typeof ActionsDistanceAnalysisRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/actions/check-friendship': {
      id: '/actions/check-friendship'
      path: '/actions/check-friendship'
      fullPath: '/actions/check-friendship'
      preLoaderRoute: typeof ActionsCheckFriendshipRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/actions/add-user': {
      id: '/actions/add-user'
      path: '/actions/add-user'
      fullPath: '/actions/add-user'
      preLoaderRoute: typeof ActionsAddUserRouteImport
      parentRoute: typeof rootRouteImport
    }
  }
}

const rootRouteChildren: RootRouteChildren = {
  IndexRoute: IndexRoute,
  StatusRoute: StatusRoute,
  ActionsAddUserRoute: ActionsAddUserRoute,
  ActionsCheckFriendshipRoute: ActionsCheckFriendshipRoute,
  ActionsDistanceAnalysisRoute: ActionsDistanceAnalysisRoute,
  ActionsEditDeleteUserRoute: ActionsEditDeleteUserRoute,
  ActionsFriendSuggestionsRoute: ActionsFriendSuggestionsRoute,
  ActionsMutualFriendsRoute: ActionsMutualFriendsRoute,
  ActionsNetworkGroupsRoute: ActionsNetworkGroupsRoute,
  ActionsShortestPathRoute: ActionsShortestPathRoute,
  ActionsUserFriendsRoute: ActionsUserFriendsRoute,
}
export const routeTree = rootRouteImport
  ._addFileChildren(rootRouteChildren)
  ._addFileTypes<FileRouteTypes>()
