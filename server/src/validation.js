import { body } from "express-validator";

const PASSWORD_LENGHT = 5;

export const loginValidation = [
  body("email", "Please input email").isEmail(),
  body(
    "passwordHash",
    "Please, password has to be more than 5 symbols"
  ).isLength({ min: PASSWORD_LENGHT }),
];

export const registerValidation = [
  body("email", "Please, input email").isEmail(),
  body(
    "passwordHash",
    "Please, password has to be more than 5 symbols"
  ).isLength({ min: PASSWORD_LENGHT }),
  body("username", "Please, username has to be more than 3 symbols").isLength({
    min: 3,
  }),
  body("profilePicture").optional().isString(), // Maybe .isUrl()?
];

export const postCreateValidation = [
  body("title", "Please, input title").isLength({ min: 1 }).isString(),
  body("text", "Please, input text").isLength({ min: 3 }).isString(),
  body("tags", "Please, input tags").optional().isArray(),
  body("imageUrl", "Please, input image URL").optional().isString(), // Maybe .isURL()?
];

export const commentValidation = [
  body("text", "Please input text").isLength({min: 1}).isString(),
]
