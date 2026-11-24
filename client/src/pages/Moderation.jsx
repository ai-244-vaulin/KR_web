import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

import axios from "../axios";
import { selectIsAuth, selectIsModerator } from "../redux/slices/authSlice";

import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import TextField from "@mui/material/TextField";

export const Moderation = () => {
  const isAuth = useSelector(selectIsAuth);
  const isMod = useSelector(selectIsModerator);

  const [status, setStatus] = React.useState("open");
  const [reports, setReports] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [message, setMessage] = React.useState("");
  const [error, setError] = React.useState("");

  const [hideReportId, setHideReportId] = React.useState(null);
  const [hideReason, setHideReason] = React.useState("");

  const loadReports = (tabStatus) => {
    setLoading(true);
    setError("");
    axios
      .get("/moderation/reports", { params: { status: tabStatus } })
      .then((res) => {
        setReports(res.data.reports || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Failed to load reports");
        setLoading(false);
      });
  };

  React.useEffect(() => {
    if (isMod) {
      loadReports(status);
    }
  }, [isMod, status]);

  if (!isAuth) {
    return (
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 600, mx: "auto" }}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Please log in as a moderator.
        </Alert>
        <Button component={Link} to="/login" variant="contained">
          Log in
        </Button>
      </Paper>
    );
  }

  if (!isMod) {
    return (
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 600, mx: "auto" }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          403 Forbidden: Moderator role is required to open this page.
        </Alert>
        <Button component={Link} to="/" variant="outlined">
          Back to Posts
        </Button>
      </Paper>
    );
  }

  const handleHide = async (commentId) => {
    if (hideReason.trim().length < 5) {
      setError("Moderation reason must be at least 5 characters");
      return;
    }
    try {
      setError("");
      await axios.patch(`/moderation/comments/${commentId}/hide`, { reason: hideReason.trim() });
      setHideReportId(null);
      setHideReason("");
      setMessage("Comment hidden and report marked resolved");
      loadReports(status);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to hide comment");
    }
  };

  return (
    <div style={{ maxWidth: 850, margin: "0 auto" }}>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
        Moderation Queue
      </Typography>

      <Tabs value={status} onChange={(e, val) => setStatus(val)} sx={{ mb: 2 }}>
        <Tab value="open" label="Open" />
        <Tab value="resolved" label="Resolved" />
      </Tabs>

      {message && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage("")}>
          {message}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Typography color="text.secondary">Loading reports...</Typography>
      ) : reports.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
          <Typography color="text.secondary">No reports in this tab.</Typography>
        </Paper>
      ) : (
        reports.map((rep) => (
          <Paper key={rep._id} variant="outlined" sx={{ p: 2.5, mb: 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Chip label={rep.status} size="small" color={rep.status === "open" ? "error" : "default"} />
                <Chip
                  label={rep.comment?.isHidden ? "Hidden" : "Visible"}
                  size="small"
                  variant="outlined"
                  color={rep.comment?.isHidden ? "warning" : "primary"}
                />
              </div>
              {rep.post?._id && (
                <Button component={Link} to={`/posts/${rep.post._id}`} size="small">
                  Open post
                </Button>
              )}
            </div>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Reported by <strong>{rep.reporter?.username || "User"}</strong> Reason:{" "}
              <strong>{rep.reason}</strong>
            </Typography>

            <Paper variant="outlined" sx={{ p: 1.5, my: 1.5, bgcolor: "#f9fafb" }}>
              <Typography variant="caption" color="text.secondary">
                Comment by {rep.comment?.user?.username || "Unknown"}:
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                {rep.comment ? rep.comment.text : "[Deleted comment]"}
              </Typography>
            </Paper>

            {hideReportId === rep._id ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <TextField
                  size="small"
                  label="Reason for hiding"
                  value={hideReason}
                  onChange={(e) => setHideReason(e.target.value)}
                  sx={{ flex: "1 1 220px" }}
                />
                <Button
                  variant="contained"
                  color="warning"
                  size="small"
                  onClick={() => handleHide(rep.comment._id)}
                >
                  Confirm hide
                </Button>
                <Button size="small" onClick={() => setHideReportId(null)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {rep.comment && !rep.comment.isHidden && (
                  <Button
                    variant="contained"
                    color="warning"
                    size="small"
                    onClick={() => {
                      setHideReportId(rep._id);
                      setHideReason(rep.reason || "");
                    }}
                  >
                    Hide comment
                  </Button>
                )}
              </div>
            )}
          </Paper>
        ))
      )}
    </div>
  );
};
