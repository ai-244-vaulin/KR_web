import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

import { loginAccount } from "../../redux/slices/authSlice";
import { selectIsAuth } from "../../redux/slices/authSlice";

import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import styles from "./Login.module.scss";

export const Login = () => {
  const dispatch = useDispatch();

  const isAuth = useSelector(selectIsAuth);

  const {
    register,
    setError,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange",
  });

  const onSubmit = async (authData) => {
    const { email, password } = authData;

    // For backend there isn't field "password". It knows "passwordHash". Check in openapi file doc
    const userData = await dispatch(loginAccount({
      email,
      passwordHash: password,
    }));

    if (userData.payload) {
      window.localStorage.setItem("token", userData.payload.token)
    }
    else {
      alert("No auth :(");
    }
  };

  if (isAuth) {
    return <Navigate to="/"></Navigate>
  }

  return (
    <Paper elevation={0} classes={{ root: styles.root }}>
      <Typography classes={{ root: styles.title }} variant="h5">
        Вход в аккаунт
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <TextField
          className={styles.field}
          label="E-Mail"
          error={Boolean(errors.email?.message)}
          helperText={errors.email?.message}
          {...register("email", { required: "Enter email pls" })}
          type="email"
          fullWidth
        />
        <TextField
          className={styles.field}
          label="password"
          error={Boolean(errors.password?.message)}
          helperText={errors.password?.message}
          type="password"
          {...register("password", { required: "Enter password pls" })}
          fullWidth
        />
        <Button disabled={!isValid} type="submit" size="large" variant="contained" fullWidth>
          Войти
        </Button>
      </form>
    </Paper>
  );
};
