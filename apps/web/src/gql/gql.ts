/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  fragment ItemCard on Item {\n    id\n    type\n    name\n    nameKo\n    region\n    imageUrl\n    startDate\n    endDate\n    status\n    category\n    averageRating\n    commentCount\n    likeCount\n    isLiked\n  }\n": typeof types.ItemCardFragmentDoc,
    "\n  query FilterOptions {\n    itemFilters {\n      regions {\n        value: code\n        label: name\n      }\n      categories {\n        value: code\n        label: name\n      }\n    }\n  }\n": typeof types.FilterOptionsDocument,
    "\n  mutation SetItemLike($itemId: Int!, $liked: Boolean!) {\n    setItemLike(itemId: $itemId, liked: $liked) {\n      isLiked\n      likeCount\n    }\n  }\n": typeof types.SetItemLikeDocument,
    "\n  query Attractions(\n    $page: Int!\n    $search: String\n    $region: String\n    $category: String\n    $sort: AttractionSort\n  ) {\n    attractions(\n      page: $page\n      search: $search\n      region: $region\n      category: $category\n      sort: $sort\n    ) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n": typeof types.AttractionsDocument,
    "\n  query FestivalCalendar($month: String!) {\n    festivalCalendar(month: $month) {\n      ongoingCount\n      days {\n        date\n        count\n      }\n    }\n  }\n": typeof types.FestivalCalendarDocument,
    "\n  query DayFestivals($day: String!, $pageSize: Int!) {\n    festivals(from: $day, to: $day, pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n      totalCount\n    }\n  }\n": typeof types.DayFestivalsDocument,
    "\n  query Festivals(\n    $page: Int!\n    $search: String\n    $region: String\n    $status: FestivalStatus\n    $from: String\n    $to: String\n    $sort: FestivalSort\n  ) {\n    festivals(\n      page: $page\n      search: $search\n      region: $region\n      status: $status\n      from: $from\n      to: $to\n      sort: $sort\n    ) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n": typeof types.FestivalsDocument,
    "\n  query Home($pageSize: Int!) {\n    festivals(pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n    }\n    attractions(pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n    }\n  }\n": typeof types.HomeDocument,
    "\n  fragment CommentFields on Comment {\n    id\n    authorName\n    rating\n    content\n    createdAt\n    isEdited\n    likeCount\n    isLiked\n  }\n": typeof types.CommentFieldsFragmentDoc,
    "\n  query CommentSection($itemId: Int!) {\n    myComment(itemId: $itemId) {\n      ...CommentFields\n    }\n    comments(itemId: $itemId) {\n      comments {\n        ...CommentFields\n      }\n      nextCursor\n    }\n  }\n": typeof types.CommentSectionDocument,
    "\n  query MoreComments($itemId: Int!, $after: String!) {\n    comments(itemId: $itemId, after: $after) {\n      comments {\n        ...CommentFields\n      }\n      nextCursor\n    }\n  }\n": typeof types.MoreCommentsDocument,
    "\n  mutation CreateComment($itemId: Int!, $rating: Int!, $content: String!) {\n    createComment(itemId: $itemId, rating: $rating, content: $content) {\n      ...CommentFields\n    }\n  }\n": typeof types.CreateCommentDocument,
    "\n  mutation UpdateComment($id: Int!, $rating: Int!, $content: String!) {\n    updateComment(id: $id, rating: $rating, content: $content) {\n      ...CommentFields\n    }\n  }\n": typeof types.UpdateCommentDocument,
    "\n  mutation DeleteComment($id: Int!) {\n    deleteComment(id: $id)\n  }\n": typeof types.DeleteCommentDocument,
    "\n  mutation SetCommentLike($commentId: Int!, $liked: Boolean!) {\n    setCommentLike(commentId: $commentId, liked: $liked) {\n      isLiked\n      likeCount\n    }\n  }\n": typeof types.SetCommentLikeDocument,
    "\n  query ItemDetail($id: Int!) {\n    item(id: $id) {\n      id\n      type\n      name\n      nameKo\n      address\n      latitude\n      longitude\n      region\n      category\n      imageUrl\n      images\n      startDate\n      endDate\n      status\n      description\n      visitInfo {\n        label\n        text\n      }\n      homepageUrl\n      averageRating\n      commentCount\n      likeCount\n      isLiked\n    }\n  }\n": typeof types.ItemDetailDocument,
    "\n  query NearbyPlaces($itemId: Int!, $type: NearbyPlaceType) {\n    nearbyPlaces(itemId: $itemId, type: $type) {\n      types\n      places {\n        id\n        type\n        name\n        nameKo\n        imageUrl\n        distance\n        latitude\n        longitude\n      }\n    }\n  }\n": typeof types.NearbyPlacesDocument,
    "\n  mutation DeleteMyAccount {\n    deleteMyAccount\n  }\n": typeof types.DeleteMyAccountDocument,
    "\n  query LikedItems($type: ItemType!, $page: Int!) {\n    likedItems(type: $type, page: $page) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n": typeof types.LikedItemsDocument,
    "\n  mutation UpdateMyName($name: String!) {\n    updateMyName(name: $name) {\n      id\n      name\n    }\n  }\n": typeof types.UpdateMyNameDocument,
    "\n  query Health {\n    health\n  }\n": typeof types.HealthDocument,
    "\n  query Me {\n    me {\n      id\n      name\n    }\n  }\n": typeof types.MeDocument,
    "\n  mutation Login($idToken: String!) {\n    login(idToken: $idToken) {\n      id\n      name\n    }\n  }\n": typeof types.LoginDocument,
    "\n  mutation Logout {\n    logout\n  }\n": typeof types.LogoutDocument,
};
const documents: Documents = {
    "\n  fragment ItemCard on Item {\n    id\n    type\n    name\n    nameKo\n    region\n    imageUrl\n    startDate\n    endDate\n    status\n    category\n    averageRating\n    commentCount\n    likeCount\n    isLiked\n  }\n": types.ItemCardFragmentDoc,
    "\n  query FilterOptions {\n    itemFilters {\n      regions {\n        value: code\n        label: name\n      }\n      categories {\n        value: code\n        label: name\n      }\n    }\n  }\n": types.FilterOptionsDocument,
    "\n  mutation SetItemLike($itemId: Int!, $liked: Boolean!) {\n    setItemLike(itemId: $itemId, liked: $liked) {\n      isLiked\n      likeCount\n    }\n  }\n": types.SetItemLikeDocument,
    "\n  query Attractions(\n    $page: Int!\n    $search: String\n    $region: String\n    $category: String\n    $sort: AttractionSort\n  ) {\n    attractions(\n      page: $page\n      search: $search\n      region: $region\n      category: $category\n      sort: $sort\n    ) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n": types.AttractionsDocument,
    "\n  query FestivalCalendar($month: String!) {\n    festivalCalendar(month: $month) {\n      ongoingCount\n      days {\n        date\n        count\n      }\n    }\n  }\n": types.FestivalCalendarDocument,
    "\n  query DayFestivals($day: String!, $pageSize: Int!) {\n    festivals(from: $day, to: $day, pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n      totalCount\n    }\n  }\n": types.DayFestivalsDocument,
    "\n  query Festivals(\n    $page: Int!\n    $search: String\n    $region: String\n    $status: FestivalStatus\n    $from: String\n    $to: String\n    $sort: FestivalSort\n  ) {\n    festivals(\n      page: $page\n      search: $search\n      region: $region\n      status: $status\n      from: $from\n      to: $to\n      sort: $sort\n    ) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n": types.FestivalsDocument,
    "\n  query Home($pageSize: Int!) {\n    festivals(pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n    }\n    attractions(pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n    }\n  }\n": types.HomeDocument,
    "\n  fragment CommentFields on Comment {\n    id\n    authorName\n    rating\n    content\n    createdAt\n    isEdited\n    likeCount\n    isLiked\n  }\n": types.CommentFieldsFragmentDoc,
    "\n  query CommentSection($itemId: Int!) {\n    myComment(itemId: $itemId) {\n      ...CommentFields\n    }\n    comments(itemId: $itemId) {\n      comments {\n        ...CommentFields\n      }\n      nextCursor\n    }\n  }\n": types.CommentSectionDocument,
    "\n  query MoreComments($itemId: Int!, $after: String!) {\n    comments(itemId: $itemId, after: $after) {\n      comments {\n        ...CommentFields\n      }\n      nextCursor\n    }\n  }\n": types.MoreCommentsDocument,
    "\n  mutation CreateComment($itemId: Int!, $rating: Int!, $content: String!) {\n    createComment(itemId: $itemId, rating: $rating, content: $content) {\n      ...CommentFields\n    }\n  }\n": types.CreateCommentDocument,
    "\n  mutation UpdateComment($id: Int!, $rating: Int!, $content: String!) {\n    updateComment(id: $id, rating: $rating, content: $content) {\n      ...CommentFields\n    }\n  }\n": types.UpdateCommentDocument,
    "\n  mutation DeleteComment($id: Int!) {\n    deleteComment(id: $id)\n  }\n": types.DeleteCommentDocument,
    "\n  mutation SetCommentLike($commentId: Int!, $liked: Boolean!) {\n    setCommentLike(commentId: $commentId, liked: $liked) {\n      isLiked\n      likeCount\n    }\n  }\n": types.SetCommentLikeDocument,
    "\n  query ItemDetail($id: Int!) {\n    item(id: $id) {\n      id\n      type\n      name\n      nameKo\n      address\n      latitude\n      longitude\n      region\n      category\n      imageUrl\n      images\n      startDate\n      endDate\n      status\n      description\n      visitInfo {\n        label\n        text\n      }\n      homepageUrl\n      averageRating\n      commentCount\n      likeCount\n      isLiked\n    }\n  }\n": types.ItemDetailDocument,
    "\n  query NearbyPlaces($itemId: Int!, $type: NearbyPlaceType) {\n    nearbyPlaces(itemId: $itemId, type: $type) {\n      types\n      places {\n        id\n        type\n        name\n        nameKo\n        imageUrl\n        distance\n        latitude\n        longitude\n      }\n    }\n  }\n": types.NearbyPlacesDocument,
    "\n  mutation DeleteMyAccount {\n    deleteMyAccount\n  }\n": types.DeleteMyAccountDocument,
    "\n  query LikedItems($type: ItemType!, $page: Int!) {\n    likedItems(type: $type, page: $page) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n": types.LikedItemsDocument,
    "\n  mutation UpdateMyName($name: String!) {\n    updateMyName(name: $name) {\n      id\n      name\n    }\n  }\n": types.UpdateMyNameDocument,
    "\n  query Health {\n    health\n  }\n": types.HealthDocument,
    "\n  query Me {\n    me {\n      id\n      name\n    }\n  }\n": types.MeDocument,
    "\n  mutation Login($idToken: String!) {\n    login(idToken: $idToken) {\n      id\n      name\n    }\n  }\n": types.LoginDocument,
    "\n  mutation Logout {\n    logout\n  }\n": types.LogoutDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ItemCard on Item {\n    id\n    type\n    name\n    nameKo\n    region\n    imageUrl\n    startDate\n    endDate\n    status\n    category\n    averageRating\n    commentCount\n    likeCount\n    isLiked\n  }\n"): (typeof documents)["\n  fragment ItemCard on Item {\n    id\n    type\n    name\n    nameKo\n    region\n    imageUrl\n    startDate\n    endDate\n    status\n    category\n    averageRating\n    commentCount\n    likeCount\n    isLiked\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query FilterOptions {\n    itemFilters {\n      regions {\n        value: code\n        label: name\n      }\n      categories {\n        value: code\n        label: name\n      }\n    }\n  }\n"): (typeof documents)["\n  query FilterOptions {\n    itemFilters {\n      regions {\n        value: code\n        label: name\n      }\n      categories {\n        value: code\n        label: name\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetItemLike($itemId: Int!, $liked: Boolean!) {\n    setItemLike(itemId: $itemId, liked: $liked) {\n      isLiked\n      likeCount\n    }\n  }\n"): (typeof documents)["\n  mutation SetItemLike($itemId: Int!, $liked: Boolean!) {\n    setItemLike(itemId: $itemId, liked: $liked) {\n      isLiked\n      likeCount\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Attractions(\n    $page: Int!\n    $search: String\n    $region: String\n    $category: String\n    $sort: AttractionSort\n  ) {\n    attractions(\n      page: $page\n      search: $search\n      region: $region\n      category: $category\n      sort: $sort\n    ) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n"): (typeof documents)["\n  query Attractions(\n    $page: Int!\n    $search: String\n    $region: String\n    $category: String\n    $sort: AttractionSort\n  ) {\n    attractions(\n      page: $page\n      search: $search\n      region: $region\n      category: $category\n      sort: $sort\n    ) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query FestivalCalendar($month: String!) {\n    festivalCalendar(month: $month) {\n      ongoingCount\n      days {\n        date\n        count\n      }\n    }\n  }\n"): (typeof documents)["\n  query FestivalCalendar($month: String!) {\n    festivalCalendar(month: $month) {\n      ongoingCount\n      days {\n        date\n        count\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DayFestivals($day: String!, $pageSize: Int!) {\n    festivals(from: $day, to: $day, pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n      totalCount\n    }\n  }\n"): (typeof documents)["\n  query DayFestivals($day: String!, $pageSize: Int!) {\n    festivals(from: $day, to: $day, pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n      totalCount\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Festivals(\n    $page: Int!\n    $search: String\n    $region: String\n    $status: FestivalStatus\n    $from: String\n    $to: String\n    $sort: FestivalSort\n  ) {\n    festivals(\n      page: $page\n      search: $search\n      region: $region\n      status: $status\n      from: $from\n      to: $to\n      sort: $sort\n    ) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n"): (typeof documents)["\n  query Festivals(\n    $page: Int!\n    $search: String\n    $region: String\n    $status: FestivalStatus\n    $from: String\n    $to: String\n    $sort: FestivalSort\n  ) {\n    festivals(\n      page: $page\n      search: $search\n      region: $region\n      status: $status\n      from: $from\n      to: $to\n      sort: $sort\n    ) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Home($pageSize: Int!) {\n    festivals(pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n    }\n    attractions(pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n    }\n  }\n"): (typeof documents)["\n  query Home($pageSize: Int!) {\n    festivals(pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n    }\n    attractions(pageSize: $pageSize) {\n      items {\n        ...ItemCard\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CommentFields on Comment {\n    id\n    authorName\n    rating\n    content\n    createdAt\n    isEdited\n    likeCount\n    isLiked\n  }\n"): (typeof documents)["\n  fragment CommentFields on Comment {\n    id\n    authorName\n    rating\n    content\n    createdAt\n    isEdited\n    likeCount\n    isLiked\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CommentSection($itemId: Int!) {\n    myComment(itemId: $itemId) {\n      ...CommentFields\n    }\n    comments(itemId: $itemId) {\n      comments {\n        ...CommentFields\n      }\n      nextCursor\n    }\n  }\n"): (typeof documents)["\n  query CommentSection($itemId: Int!) {\n    myComment(itemId: $itemId) {\n      ...CommentFields\n    }\n    comments(itemId: $itemId) {\n      comments {\n        ...CommentFields\n      }\n      nextCursor\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MoreComments($itemId: Int!, $after: String!) {\n    comments(itemId: $itemId, after: $after) {\n      comments {\n        ...CommentFields\n      }\n      nextCursor\n    }\n  }\n"): (typeof documents)["\n  query MoreComments($itemId: Int!, $after: String!) {\n    comments(itemId: $itemId, after: $after) {\n      comments {\n        ...CommentFields\n      }\n      nextCursor\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateComment($itemId: Int!, $rating: Int!, $content: String!) {\n    createComment(itemId: $itemId, rating: $rating, content: $content) {\n      ...CommentFields\n    }\n  }\n"): (typeof documents)["\n  mutation CreateComment($itemId: Int!, $rating: Int!, $content: String!) {\n    createComment(itemId: $itemId, rating: $rating, content: $content) {\n      ...CommentFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateComment($id: Int!, $rating: Int!, $content: String!) {\n    updateComment(id: $id, rating: $rating, content: $content) {\n      ...CommentFields\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateComment($id: Int!, $rating: Int!, $content: String!) {\n    updateComment(id: $id, rating: $rating, content: $content) {\n      ...CommentFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteComment($id: Int!) {\n    deleteComment(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteComment($id: Int!) {\n    deleteComment(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetCommentLike($commentId: Int!, $liked: Boolean!) {\n    setCommentLike(commentId: $commentId, liked: $liked) {\n      isLiked\n      likeCount\n    }\n  }\n"): (typeof documents)["\n  mutation SetCommentLike($commentId: Int!, $liked: Boolean!) {\n    setCommentLike(commentId: $commentId, liked: $liked) {\n      isLiked\n      likeCount\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ItemDetail($id: Int!) {\n    item(id: $id) {\n      id\n      type\n      name\n      nameKo\n      address\n      latitude\n      longitude\n      region\n      category\n      imageUrl\n      images\n      startDate\n      endDate\n      status\n      description\n      visitInfo {\n        label\n        text\n      }\n      homepageUrl\n      averageRating\n      commentCount\n      likeCount\n      isLiked\n    }\n  }\n"): (typeof documents)["\n  query ItemDetail($id: Int!) {\n    item(id: $id) {\n      id\n      type\n      name\n      nameKo\n      address\n      latitude\n      longitude\n      region\n      category\n      imageUrl\n      images\n      startDate\n      endDate\n      status\n      description\n      visitInfo {\n        label\n        text\n      }\n      homepageUrl\n      averageRating\n      commentCount\n      likeCount\n      isLiked\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query NearbyPlaces($itemId: Int!, $type: NearbyPlaceType) {\n    nearbyPlaces(itemId: $itemId, type: $type) {\n      types\n      places {\n        id\n        type\n        name\n        nameKo\n        imageUrl\n        distance\n        latitude\n        longitude\n      }\n    }\n  }\n"): (typeof documents)["\n  query NearbyPlaces($itemId: Int!, $type: NearbyPlaceType) {\n    nearbyPlaces(itemId: $itemId, type: $type) {\n      types\n      places {\n        id\n        type\n        name\n        nameKo\n        imageUrl\n        distance\n        latitude\n        longitude\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteMyAccount {\n    deleteMyAccount\n  }\n"): (typeof documents)["\n  mutation DeleteMyAccount {\n    deleteMyAccount\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query LikedItems($type: ItemType!, $page: Int!) {\n    likedItems(type: $type, page: $page) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n"): (typeof documents)["\n  query LikedItems($type: ItemType!, $page: Int!) {\n    likedItems(type: $type, page: $page) {\n      items {\n        ...ItemCard\n      }\n      totalPages\n      totalCount\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateMyName($name: String!) {\n    updateMyName(name: $name) {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateMyName($name: String!) {\n    updateMyName(name: $name) {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Health {\n    health\n  }\n"): (typeof documents)["\n  query Health {\n    health\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Me {\n    me {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  query Me {\n    me {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Login($idToken: String!) {\n    login(idToken: $idToken) {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  mutation Login($idToken: String!) {\n    login(idToken: $idToken) {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Logout {\n    logout\n  }\n"): (typeof documents)["\n  mutation Logout {\n    logout\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;