import React from "react";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import styles from "./SideBlock.module.scss";

export const SideBlock = ({ title, action, children }) => {
  return (
    <Paper variant="outlined" className={styles.root}>
      <div className={styles.header}>
        <Typography variant="h6" sx={{ fontSize: 16, fontWeight: 600 }}>
          {title}
        </Typography>
        {action}
      </div>
      {children}
    </Paper>
  );
};
