import React from "react";
import Avatar from "@mui/material/Avatar";
import styles from "./UserInfo.module.scss";

export const UserInfo = ({ fullName, role, additionalText }) => {
  const name = fullName || "Unknown";
  const dateText = additionalText ? new Date(additionalText).toLocaleDateString("en-US") : "";

  return (
    <div className={styles.root}>
      <Avatar
        sx={{
          width: 32,
          height: 32,
          fontSize: 14,
          bgcolor: role === "moderator" ? "#ea580c" : "#0d9488",
        }}
      >
        {name[0].toUpperCase()}
      </Avatar>
      <div className={styles.userDetails}>
        <span className={styles.userName}>
          {name} {role === "moderator" ? "(Mod)" : ""}
        </span>
        {dateText && <span className={styles.additional}>{dateText}</span>}
      </div>
    </div>
  );
};
