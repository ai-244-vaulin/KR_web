import React from "react";

import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import TagIcon from "@mui/icons-material/Tag";
import ListItemText from "@mui/material/ListItemText";
import Skeleton from "@mui/material/Skeleton";
import IconButton from "@mui/material/IconButton";
import ClearIcon from "@mui/icons-material/Clear";

import { SideBlock } from "./SideBlock";

export const TagsBlock = ({ items, isLoading, onClickSortTag }) => {
  return (
    <SideBlock title="Последние Тэги" onClickSortTag={onClickSortTag}>
      <List style={{ position: "relative" }}>
        <IconButton style={{ position: "absolute", top: -37.5, right: 10 }} color="primary" onClick={() => onClickSortTag("none")}>
          <ClearIcon />
        </IconButton>
        {(isLoading ? [...Array(5)] : items).map((name, i) => (
          <div
            style={{ textDecoration: "none", color: "black" }}
            onClick={() => onClickSortTag(name)}
            key={i}
          >
            <ListItem disablePadding>
              <ListItemButton>
                <ListItemIcon>
                  <TagIcon />
                </ListItemIcon>
                {isLoading ? (
                  <Skeleton width={100} />
                ) : (
                  <ListItemText primary={name} />
                )}
              </ListItemButton>
            </ListItem>
          </div>
        ))}
      </List>
    </SideBlock>
  );
};
