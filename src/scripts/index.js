import {
  addCard,
  changeCardLikeStatus,
  getCardList,
  getUserInfo,
  removeCard,
  updateUserAvatar,
  updateUserInfo,
} from "./components/api.js";
import {
  createCardElement,
  updateCardLike,
} from "./components/card.js";
import {
  closeModalWindow,
  openModalWindow,
  setCloseModalWindowEventListeners,
} from "./components/modal.js";
import { clearValidation, enableValidation } from "./components/validation.js";

const defaultAvatarUrl = new URL("../images/avatar.jpg", import.meta.url).href;

const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(
  ".popup__input_type_description",
);
const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");
const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");
const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input_type_avatar");
const infoModalWindow = document.querySelector(".popup_type_info");
const infoTitle = infoModalWindow.querySelector(".popup__title");
const infoDefinition = infoModalWindow.querySelector(".popup__info");
const infoText = infoModalWindow.querySelector(".popup__text");
const infoUserList = infoModalWindow.querySelector(".popup__list");
const definitionTemplate = document.querySelector(
  "#popup-info-definition-template",
);
const userPreviewTemplate = document.querySelector(
  "#popup-info-user-preview-template",
);

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");
const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const validationConfig = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

let currentUser;
let currentCards = [];

const setButtonText = (form, text) => {
  const button = form.querySelector(".popup__button");
  const initialText = button.dataset.initialText || button.textContent;
  button.dataset.initialText = initialText;
  button.textContent = text;
  return () => {
    button.textContent = initialText;
  };
};

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

const renderProfile = (user) => {
  currentUser = user;
  profileTitle.textContent = user.name;
  profileDescription.textContent = user.about;
  const avatarUrl = user.avatar || defaultAvatarUrl;
  const avatarImage = new Image();
  profileAvatar.style.backgroundImage = `url("${avatarUrl}")`;
  avatarImage.onload = () => {
    profileAvatar.style.backgroundImage = `url("${avatarUrl}")`;
  };
  avatarImage.onerror = () => {
    profileAvatar.style.backgroundImage = `url("${defaultAvatarUrl}")`;
  };
  avatarImage.src = avatarUrl;
};

const renderCards = (cards) => {
  currentCards = cards;
  placesWrap.replaceChildren();
  cards.forEach((data) => {
    placesWrap.append(
      createCardElement(data, {
        userId: currentUser._id,
        onPreviewPicture: handlePreviewPicture,
        onLikeIcon: handleLike,
        onDeleteCard: handleDeleteCard,
        onInfo: handleInfo,
      }),
    );
  });
};

const handleLike = (cardElement, cardId, isLiked) => {
  changeCardLikeStatus(cardId, isLiked)
    .then((cardData) => updateCardLike(cardElement, cardData, currentUser._id))
    .catch(console.log);
};

const handleDeleteCard = (cardElement, cardId) => {
  removeCard(cardId)
    .then(() => cardElement.remove())
    .catch(console.log);
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const months = [
    "января",
    "февраля",
    "марта",
    "апреля",
    "мая",
    "июня",
    "июля",
    "августа",
    "сентября",
    "октября",
    "ноября",
    "декабря",
  ];
  return `${String(date.getDate()).padStart(2, "0")} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

const createDefinition = (term, description) => {
  const item = definitionTemplate.content.cloneNode(true);
  item.querySelector(".popup__info-term").textContent = term;
  item.querySelector(".popup__info-description").textContent = description;
  return item;
};

const createUserPreview = (user) => {
  const item = userPreviewTemplate.content.cloneNode(true);
  item.querySelector(".popup__list-item").textContent = user.name;
  return item;
};

const handleInfo = (cardId) => {
  getCardList()
    .then((cards) => {
      currentCards = cards;
      const card = cards.find((item) => item._id === cardId);
      if (!card) return;

      infoTitle.textContent = `Статистика карточки «${card.name}»`;
      infoDefinition.replaceChildren(
        createDefinition("Автор", card.owner.name),
        createDefinition("Дата создания", formatDate(card.createdAt)),
        createDefinition("Количество лайков", String(card.likes.length)),
      );
      infoText.textContent = "Пользователи, поставившие лайк";
      infoUserList.replaceChildren(...card.likes.map(createUserPreview));
      openModalWindow(infoModalWindow);
    })
    .catch(console.log);
};

const handleProfileFormSubmit = (evt) => {
  evt.preventDefault();
  const restoreButton = setButtonText(profileForm, "Сохранение...");

  updateUserInfo({
    name: profileTitleInput.value,
    about: profileDescriptionInput.value,
  })
    .then((user) => {
      renderProfile(user);
      closeModalWindow(profileFormModalWindow);
    })
    .catch(console.log)
    .finally(restoreButton);
};

const handleAvatarFormSubmit = (evt) => {
  evt.preventDefault();
  const restoreButton = setButtonText(avatarForm, "Сохранение...");

  updateUserAvatar(avatarInput.value)
    .then((user) => {
      renderProfile(user);
      closeModalWindow(avatarFormModalWindow);
    })
    .catch(console.log)
    .finally(restoreButton);
};

const handleCardFormSubmit = (evt) => {
  evt.preventDefault();
  const restoreButton = setButtonText(cardForm, "Создание...");

  addCard({ name: cardNameInput.value, link: cardLinkInput.value })
    .then((card) => {
      placesWrap.prepend(
        createCardElement(card, {
          userId: currentUser._id,
          onPreviewPicture: handlePreviewPicture,
          onLikeIcon: handleLike,
          onDeleteCard: handleDeleteCard,
          onInfo: handleInfo,
        }),
      );
      currentCards = [card, ...currentCards];
      closeModalWindow(cardFormModalWindow);
    })
    .catch(console.log)
    .finally(restoreButton);
};

profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFormSubmit);

openProfileFormButton.addEventListener("click", () => {
  clearValidation(profileForm, validationConfig);
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  openModalWindow(profileFormModalWindow);
});

profileAvatar.addEventListener("click", () => {
  clearValidation(avatarForm, validationConfig);
  openModalWindow(avatarFormModalWindow);
});

openCardFormButton.addEventListener("click", () => {
  clearValidation(cardForm, validationConfig);
  openModalWindow(cardFormModalWindow);
});

const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => setCloseModalWindowEventListeners(popup));

enableValidation(validationConfig);

Promise.all([getCardList(), getUserInfo()])
  .then(([cards, user]) => {
    renderProfile(user);
    renderCards(cards);
  })
  .catch(console.log);
