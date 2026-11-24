import React from "react";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";

import { SideBlock } from "./SideBlock";

export const TagsBlock = ({ items = [], isLoading, activeTag, onClickSortTag }) => {
  return (
    <SideBlock
      title="Tags"
      action={
        activeTag && activeTag !== "none" ? (
          <Button size="small" onClick={() => onClickSortTag("none")}>
            Reset
          </Button>
        ) : null
      }
    >
      {isLoading ? (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} variant="rounded" width={65} height={28} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No tags yet
        </Typography>
      ) : (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {items.map((name) => (
            <Chip
              key={name}
              label={`#${name}`}
              size="small"
              clickable
              color={activeTag === name ? "primary" : "default"}
              variant={activeTag === name ? "filled" : "outlined"}
              onClick={() => onClickSortTag(activeTag === name ? "none" : name)}
            />
          ))}
        </div>
      )}
    </SideBlock>
  );
};
