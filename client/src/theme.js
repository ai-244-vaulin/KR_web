import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: {
      main: "#0d9488",
    },
    secondary: {
      main: "#ea580c",
    },
    background: {
      default: "#f3f4f6",
    },
  },
  typography: {
    button: {
      textTransform: "none",
      fontWeight: 500,
    },
  },
});
