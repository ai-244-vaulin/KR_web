import React from "react";
import Skeleton from "@mui/material/Skeleton";
import styles from "./Post.module.scss";

export const PostSkeleton = () => {
  return (
    <div className={styles.root}>
      <Skeleton variant="rounded" width={85} height={24} sx={{ mb: 1.5 }} />
      <Skeleton variant="text" width="75%" height={34} />
      <Skeleton variant="text" width="100%" height={20} />
      <Skeleton variant="text" width="90%" height={20} sx={{ mb: 2 }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Skeleton variant="text" width={120} height={24} />
        <Skeleton variant="text" width={70} height={20} />
      </div>
    </div>
  );
};
