import React from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";

import { clearError, registerMe, selectIsAuth } from "../../redux/slices/authSlice";

import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";

import styles from "./Registration.module.scss";

export const Registration = () => {
  const dispatch = useDispatch();
  const isAuth = useSelector(selectIsAuth);
  const { status, error } = useSelector((state) => state.auth);

  React.useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { username: "", email: "", password: "" },
  });

  const onSubmit = async (values) => {
    await dispatch(registerMe(values));
  };

  if (isAuth) {
    return <Navigate to="/" replace />;
  }

  return (
    <Paper variant="outlined" className={styles.root}>
      <Typography className={styles.title} variant="h5">
        Create account
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <form onSubmit={handleSubmit(onSubmit)}>
        <TextField
          className={styles.field}
          label="Username"
          error={Boolean(errors.username)}
          helperText={errors.username?.message}
          {...register("username", {
            required: "Enter username",
            minLength: { value: 3, message: "At least 3 characters" },
          })}
          fullWidth
        />
        <TextField
          className={styles.field}
          label="Email"
          type="email"
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          {...register("email", { required: "Enter email" })}
          fullWidth
        />
        <TextField
          className={styles.field}
          label="Password"
          type="password"
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
          {...register("password", {
            required: "Enter password",
            minLength: { value: 6, message: "At least 6 characters" },
          })}
          fullWidth
        />
        <Button disabled={status === "loading"} type="submit" size="large" variant="contained" fullWidth>
          Sign up
        </Button>
      </form>
      <Typography variant="body2" sx={{ mt: 2, textAlign: "center" }}>
        Already have an account? <Link to="/login">Log in</Link>
      </Typography>
    </Paper>
  );
};
