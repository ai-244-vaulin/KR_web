import React from 'react';
import SimpleMDE from 'react-simplemde-editor';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

import { selectIsAuth } from '../../redux/slices/authSlice';
import axios from '../../axios';

import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';

import 'easymde/dist/easymde.min.css';
import styles from './AddOrUpdatePost.module.scss';

export const AddOrUpdatePost = () => {
  const navigate = useNavigate();

  const { id } = useParams();

  const [editablePost, setDataIntoEditablePost] = React.useState(null);

  const [isPostUploading, setPostLoadingStatus] = React.useState(false);

  const [imageUrl, setImageUrl] = React.useState("");
  const [postMainContent, setPostMainContent] = React.useState("");
  const [postTitle, setPostTitle] = React.useState("");
  const [tags, setTags] = React.useState("");
  const inputFileRef = React.useRef(null);

  const isAuth = useSelector(selectIsAuth);

  const handleChangeFile = async (event) => {
    try {
      // ? Gemeni говорит что добавлять уникальные ID для файлов лучше всего на сервере
      // Я так пытался сделать, но проблема в том что мне нужно еще и получить данные (GET)
      // изображение назад, чтобы отобразить на front-end как привью.
      const imageFile = event.target.files[0];

      const uniqueId = crypto.randomUUID();
      const fileExtension = imageFile.name.split('.').pop();
      const newImageFileName = `file_${uniqueId}.${fileExtension}`;

      const renamedFile = new File([imageFile], newImageFileName, {
        type: imageFile.type,
        lastModified: imageFile.lastModified,
      });

      const formData = new FormData();
      formData.append("image", renamedFile);
      const { data } = await axios.post("/upload", formData)

      setImageUrl(data.url);
    } catch (err) {
      alert("Error in uploading image");
      console.warn(err);
    }
  };

  const onClickRemoveImage = () => {
    setImageUrl("");
  };

  const onChange = React.useCallback((value) => {
    setPostMainContent(value);
  }, []);

  const onSubmitPost = async () => {
    try {
      setPostLoadingStatus(true);

      const postData = {
        title: postTitle,
        text: postMainContent,
        tags: tags.split(" ").filter(tag => tag.trim() !== ""),
        imageUrl: imageUrl || ""
      }

      const { data } = await axios.post(`/posts`, postData)

      const postId = data._id;
      navigate(`/posts/${postId}`);
    } catch (err) {
      alert("Error in creating post")
      setPostLoadingStatus(false);
      console.warn(err);
    }
  }

  const onSubmitPatch = async () => {
    try {
      setPostLoadingStatus(true);

      const postData = {
        title: postTitle,
        text: postMainContent,
        tags: tags.split(" ").filter(tag => tag.trim() !== ""),
        imageUrl: imageUrl || ""
      }

      const { data } = await axios.patch(`/posts/${id}`, postData)

      const postId = data._id;
      navigate(`/posts/${postId}`);
    } catch (err) {
      alert("Error in editing post")
      console.warn(err);
    }
  }

  const options = React.useMemo(
    () => ({
      spellChecker: false,
      maxHeight: '400px',
      autofocus: true,
      placeholder: 'Введите текст...',
      status: false,
      autosave: {
        enabled: true,
        delay: 1000,
      },
    }),
    [],
  );

  React.useEffect(() => {
    if (id) {
      axios.get(`/posts/${id}`).then((res) => {
        setDataIntoEditablePost(res.data);
      }).catch((err) => {
        alert("Error in rendering editing page")
        console.warn(err);
      });
    }
  }, [])

  React.useEffect(() => {
    if (editablePost) {
      setPostTitle(editablePost.title);
      setPostMainContent(editablePost.text);
      setTags(editablePost.tags.join(" "));
      setImageUrl(editablePost.imageUrl || "");
    }
  }, [editablePost])

  React.useEffect(() => {
    if (!isAuth) {
      alert("You're not logged in or registered user");
      navigate("/");
    }

  }, [isAuth, navigate])


  if (!isAuth) {
    return null;
  }

  return (
    <Paper elevation={0} style={{ padding: 30 }}>
      <Button onClick={() => inputFileRef.current.click()} variant="outlined" size="large">
        Загрузить превью
      </Button>
      <input ref={inputFileRef} type="file" onChange={handleChangeFile} hidden />
      {imageUrl && (
        <>
          <Button variant="contained" color="error" onClick={onClickRemoveImage}>
            Удалить
          </Button>
          <img className={styles.image} src={`http://localhost:4440${imageUrl}`} alt="Uploaded" />
        </>
      )}
      <br />
      <br />
      <TextField
        classes={{ root: styles.title }}
        variant="standard"
        placeholder="Заголовок статьи..."
        fullWidth
        value={postTitle}
        onChange={e => setPostTitle(e.target.value)}
      />
      <TextField
        classes={{ root: styles.tags }}
        variant="standard"
        placeholder="Тэги"
        fullWidth
        value={tags}
        onChange={e => setTags(e.target.value)}
      />
      <SimpleMDE
        className={styles.editor}
        value={postMainContent}
        onChange={onChange}
        options={options} />
      <div className={styles.buttons}>
        <Button onClick={id ? onSubmitPatch : onSubmitPost} disabled={isPostUploading} size="large" variant="contained">
          {id ? "Сохранить изменения" : "Опубликовать"}
        </Button>
        <a href="/">
          <Button size="large">Отмена</Button>
        </a>
      </div>
    </Paper>
  );
};
