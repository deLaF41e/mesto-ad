const config = {
  baseUrl: `https://mesto.nomoreparties.co/v1/${import.meta.env.VITE_MESTO_GROUP_ID || "your-cohort-id"}`,
  headers: {
    authorization: import.meta.env.VITE_MESTO_TOKEN || "your-personal-token",
    "Content-Type": "application/json",
  },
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

export const getUserInfo = () => request("/users/me");
export const getCardList = () => request("/cards");

export const updateUserInfo = ({ name, about }) =>
  request("/users/me", {
    method: "PATCH",
    body: JSON.stringify({ name, about }),
  });

export const updateUserAvatar = (avatar) =>
  request("/users/me/avatar", {
    method: "PATCH",
    body: JSON.stringify({ avatar }),
  });

export const addCard = ({ name, link }) =>
  request("/cards", {
    method: "POST",
    body: JSON.stringify({ name, link }),
  });

export const removeCard = (cardId) =>
  request(`/cards/${cardId}`, { method: "DELETE" });

export const changeCardLikeStatus = (cardId, isLiked) =>
  request(`/cards/likes/${cardId}`, { method: isLiked ? "DELETE" : "PUT" });
