import React from "react";

import { SideBlock } from "./SideBlock";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";

export const CommentsBlock = ({
  title = "Comments",
  headerAction,
  items = [],
  children,
  isLoading = false,
  canReport = false,
  isModerator = false,
  onReport,
  onHide,
}) => {
  return (
    <SideBlock title={title} action={headerAction}>
      {isLoading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Skeleton variant="text" width="60%" height={22} />
          <Skeleton variant="text" width="90%" height={18} />
          <Skeleton variant="text" width="50%" height={22} />
          <Skeleton variant="text" width="85%" height={18} />
        </div>
      ) : items.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No comments yet.
        </Typography>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {items.map((item, idx) => (
            <div
              key={item._id || idx}
              style={{
                padding: item.isHidden ? 10 : "0 0 10px 0",
                borderBottom: item.isHidden ? "none" : "1px solid #f3f4f6",
                backgroundColor: item.isHidden ? "#fff7ed" : "transparent",
                border: item.isHidden ? "1px solid #fed7aa" : undefined,
                borderRadius: item.isHidden ? 6 : 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 6,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    {item.user?.username || "User"}
                  </Typography>
                  {item.isHidden && <Chip label="Hidden" size="small" color="warning" />}
                </div>

                <div style={{ display: "flex", gap: 4 }}>
                  {canReport && !item.isHidden && onReport && (
                    <Button size="small" color="inherit" onClick={() => onReport(item)}>
                      Report
                    </Button>
                  )}
                  {isModerator && !item.isHidden && onHide && (
                    <Button size="small" color="warning" onClick={() => onHide(item)}>
                      Hide
                    </Button>
                  )}
                </div>
              </div>

              <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: "pre-line", wordBreak: "break-word" }}>
                {item.text}
              </Typography>

              {item.isHidden && item.moderationReason && (
                <Typography variant="caption" color="warning.dark" sx={{ display: "block", mt: 0.5 }}>
                  Reason: {item.moderationReason}
                </Typography>
              )}
            </div>
          ))}
        </div>
      )}
      {children}
    </SideBlock>
  );
};
