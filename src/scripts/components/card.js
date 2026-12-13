const getTemplate = () =>
  document.getElementById("card-template").content.querySelector(".card").cloneNode(true);

export const createCardElement = (
  data,
  { userId, onPreviewPicture, onLikeIcon, onDeleteCard, onInfo },
) => {
  const cardElement = getTemplate();
  const likeButton = cardElement.querySelector(".card__like-button");
  const likeCount = cardElement.querySelector(".card__like-count");
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");
  const infoButton = cardElement.querySelector(".card__control-button_type_info");
  const cardImage = cardElement.querySelector(".card__image");

  cardElement.dataset.cardId = data._id;
  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardElement.querySelector(".card__title").textContent = data.name;
  likeCount.textContent = data.likes?.length || 0;

  if (data.likes?.some((user) => user._id === userId)) {
    likeButton.classList.add("card__like-button_is-active");
  }

  if (data.owner?._id !== userId) {
    deleteButton.remove();
  } else {
    deleteButton.addEventListener("click", () => onDeleteCard(cardElement, data._id));
  }

  likeButton.addEventListener("click", () =>
    onLikeIcon(
      cardElement,
      data._id,
      likeButton.classList.contains("card__like-button_is-active"),
    ),
  );

  cardImage.addEventListener("click", () =>
    onPreviewPicture({ name: data.name, link: data.link }),
  );

  infoButton.addEventListener("click", () => onInfo(data._id));

  return cardElement;
};

export const updateCardLike = (cardElement, cardData, userId) => {
  const likeButton = cardElement.querySelector(".card__like-button");
  const likeCount = cardElement.querySelector(".card__like-count");

  likeButton.classList.toggle(
    "card__like-button_is-active",
    cardData.likes.some((user) => user._id === userId),
  );
  likeCount.textContent = cardData.likes.length;
};
