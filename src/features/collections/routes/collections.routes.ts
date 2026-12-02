export enum COLLECTIONS_ROUTES {
  FETCH_COLLECTIONS = "/api/collections/fetchCollection",
  CREATE_COLLECTION = "/api/collections/createCollection",
  UPDATE_COLLECTION = "/api/collections/updateCollection",
  ADD_TO_COLLECTION = "/api/collections/addToCollection",
  REMOVE_FROM_COLLECTION = "/api/collections/removeFromCollection",
  DELETE_COLLECTION = "/api/collections/deleteCollection",
  VIEW_COLLECTION = "/api/collections/viewCollection",
  LIKE_COLLECTION = "/api/collections/likeCollection",
  UNLIKE_COLLECTION = "/api/collections/unlikeCollection",
}

export enum COLLECTION_LINKS_ROUTES {
  COLLECTION_LINKS = "/api/collection-links",
  PUBLIC_COLLECTIONS = "/api/collection-links/public",
}
