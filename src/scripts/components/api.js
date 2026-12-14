import { initialCards } from "../cards.js";

const apiToken = import.meta.env.VITE_MESTO_TOKEN;
const groupId = import.meta.env.VITE_MESTO_GROUP_ID;
const hasApiCredentials = Boolean(apiToken && groupId);

const config = {
  baseUrl: `https://mesto.nomoreparties.co/v1/${groupId}`,
  headers: {
    authorization: apiToken,
    "Content-Type": "application/json",
  },
};

const demoUser = {
  _id: "mesto-demo-user",
  name: "Жак-Ив Кусто",
  about: "Исследователь океана",
  avatar: new URL("../../images/avatar.jpg", import.meta.url).href,
};

const demoStorageKey = "mesto-demo-state";
let demoState;

const createDemoState = () => ({
  user: { ...demoUser },
  cards: initialCards.map((card, index) => ({
    ...card,
    _id: `mesto-demo-card-${index + 1}`,
    owner: { _id: demoUser._id, name: demoUser.name },
    likes: index === 0 ? [{ _id: demoUser._id, name: demoUser.name }] : [],
    createdAt: new Date(Date.UTC(2025, 7, index + 1)).toISOString(),
  })),
});

const getDemoState = () => {
  if (!demoState) {
    try {
      demoState = JSON.parse(localStorage.getItem(demoStorageKey)) || createDemoState();
    } catch {
      demoState = createDemoState();
    }
  }
  return demoState;
};

const saveDemoState = () => {
  try {
    localStorage.setItem(demoStorageKey, JSON.stringify(getDemoState()));
  } catch {
    // The demo still works for the current page view if storage is unavailable.
  }
};

const getResponseData = (response) => {
  if (response.ok) {
    return response.json();
  }

  return Promise.reject(`Ошибка: ${response.status}`);
};

const request = (endpoint, options = {}) =>
  fetch(`${config.baseUrl}${endpoint}`, {
    ...options,
    cache: "no-store",
    headers: {
      ...config.headers,
      ...options.headers,
    },
  }).then(getResponseData);

export const getUserInfo = () =>
  hasApiCredentials ? request("/users/me") : Promise.resolve({ ...getDemoState().user });

export const getCardList = () =>
  hasApiCredentials
    ? request("/cards")
    : Promise.resolve(getDemoState().cards.map((card) => ({ ...card, likes: [...card.likes] })));

export const updateUserInfo = ({ name, about }) => {
  if (hasApiCredentials) {
    return request("/users/me", {
      method: "PATCH",
      body: JSON.stringify({ name, about }),
    });
  }

  const state = getDemoState();
  state.user = { ...state.user, name, about };
  state.cards = state.cards.map((card) =>
    card.owner._id === state.user._id
      ? { ...card, owner: { ...card.owner, name } }
      : card,
  );
  saveDemoState();
  return Promise.resolve({ ...state.user });
};

export const updateUserAvatar = (avatar) => {
  if (hasApiCredentials) {
    return request("/users/me/avatar", {
      method: "PATCH",
      body: JSON.stringify({ avatar }),
    });
  }

  const state = getDemoState();
  state.user = { ...state.user, avatar };
  saveDemoState();
  return Promise.resolve({ ...state.user });
};

export const addCard = ({ name, link }) => {
  if (hasApiCredentials) {
    return request("/cards", {
      method: "POST",
      body: JSON.stringify({ name, link }),
    });
  }

  const state = getDemoState();
  const card = {
    _id: `mesto-demo-card-${Date.now()}`,
    name,
    link,
    owner: { _id: state.user._id, name: state.user.name },
    likes: [],
    createdAt: new Date().toISOString(),
  };
  state.cards.unshift(card);
  saveDemoState();
  return Promise.resolve({ ...card });
};

export const removeCard = (cardId) => {
  if (hasApiCredentials) {
    return request(`/cards/${cardId}`, { method: "DELETE" });
  }

  const state = getDemoState();
  state.cards = state.cards.filter((card) => card._id !== cardId);
  saveDemoState();
  return Promise.resolve({});
};

export const changeCardLikeStatus = (cardId, isLiked) => {
  if (hasApiCredentials) {
    return request(`/cards/likes/${cardId}`, { method: isLiked ? "DELETE" : "PUT" });
  }

  const state = getDemoState();
  const card = state.cards.find((item) => item._id === cardId);
  if (!card) {
    return Promise.reject(new Error("Карточка не найдена"));
  }

  card.likes = isLiked
    ? card.likes.filter((user) => user._id !== state.user._id)
    : [...card.likes, { _id: state.user._id, name: state.user.name }];
  saveDemoState();
  return Promise.resolve({ ...card, likes: [...card.likes] });
};
