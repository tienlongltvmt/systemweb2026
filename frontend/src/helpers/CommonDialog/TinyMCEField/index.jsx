import React, { useRef, useEffect } from "react";
import { Box, Typography, FormHelperText, Tooltip } from "@material-ui/core";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import SunEditor from "suneditor-react";
import "./suneditor.min.css"
import clsx from "clsx";
import useStyles from "./styles";

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap";
const INTER_FALLBACK = "Inter, Arial, sans-serif";
const DEFAULT_SIZE = "14px";

const RichTextEditor = (props) => {
  
  const {
    title,
    titleSuggest,
    isSuggest,
    titleNode,
    isHighLight,
    isNoLabel,
    name,
    control,
    value,
    defaultValue,
    error,
    idError,
    require,
    requireSignal,
    disabled,
    minHeight = 300,
    maxLength,
    placeholder,
    handleOnChange,
    onFocus,
    initMCE = {},
    onImageUploadBefore,
    showImageUpdate,
    styleComponent = {},
  } = props;

  const classes = useStyles();
  const { t } = useTranslation();
  const editorRef = useRef(null);
  const isError = Boolean(error);

  const {
    field: { ref, onBlur: rhfOnBlur, value: rhfValue = "", ...inputProps },
  } = useController({
    name,
    control,
    value,
    defaultValue: defaultValue || "",
    rules: { required: require || requireSignal },
  });

  // inject font
  useEffect(() => {
    if (!document.getElementById("font-inter-link")) {
      const link = document.createElement("link");
      link.id = "font-inter-link";
      link.rel = "stylesheet";
      link.href = FONT_HREF;
      document.head.appendChild(link);
    }
  }, []);

  // set defaultValue vào editor
  useEffect(() => {
    const ed = editorRef.current?.editor;
    if (ed) ed.setContents(defaultValue || "");
  }, [defaultValue]);

  // LIFT dropdown ra body
  useEffect(() => {
    const liftDropdown = () => {
      setTimeout(() => {
        const layer = document.querySelector(".se-list-layer.on");
        const activeBtn =
          document.querySelector(".se-btn-select.se-btn-active") ||
          document.activeElement;
        if (!layer || !activeBtn?.getBoundingClientRect) return;

        const rect = activeBtn.getBoundingClientRect();
        layer.style.position = "fixed";
        layer.style.left = `${rect.left}px`;
        layer.style.top = `${rect.bottom + 4}px`;
        layer.style.zIndex = "2147483647";
        layer.style.maxHeight = "60vh";
        layer.style.overflow = "auto";

        if (layer.parentElement !== document.body) {
          document.body.appendChild(layer);
        }
      }, 0);
    };

    document.addEventListener("click", liftDropdown);
    window.addEventListener("resize", liftDropdown);
    window.addEventListener("scroll", liftDropdown, true);
    return () => {
      document.removeEventListener("click", liftDropdown);
      window.removeEventListener("resize", liftDropdown);
      window.removeEventListener("scroll", liftDropdown, true);
    };
  }, []);

  const onEditorChange = (content) => {
    const ed = editorRef.current?.editor;
    const editorLikeTinyMCE = {
      getContent: (opts) => {
        if (!ed) return "";
        if (opts?.format === "text") return ed.getText();
        return ed.getContents();
      },
      targetElm: { name },
      core: ed?.core,
    };
    const plain = editorLikeTinyMCE.getContent({ format: "text" });
    const html = editorLikeTinyMCE.getContent();

    handleOnChange?.(name, content, plain?.length ?? 0, editorLikeTinyMCE);

    if (plain?.trim()) inputProps.onChange(plain);
    else if (/<img\s/i.test(html)) inputProps.onChange("[image]");
    else inputProps.onChange("");
  };

  return (
    <Box
      className={clsx(classes.formContainer, {
        [classes.editorShellError]: isError,
        [classes.editorShellHighlight]: isHighLight,
      })}
      style={styleComponent}
    >
      {!isNoLabel && (
        <Box className={classes.titleField}>
          <Typography className={classes.titleVertical}>{title} {require && <span style={{color: '#EE0000', fontWeight: 500, fontSize: '14px'}}>*</span>}</Typography>
          {isSuggest && titleSuggest && (
            <Tooltip title={titleSuggest} arrow placement="top">
              <span />
            </Tooltip>
          )}
          {titleNode && titleNode}
        </Box>
      )}

      <input ref={ref} name={name} type="hidden" value={rhfValue || ""} readOnly />

      <div style={{ position: "relative", overflow: "visible" }}>
        <div className={classes.editorShell}>
          <SunEditor
            ref={editorRef}
            disable={disabled}
            placeholder={placeholder}
            height={`${minHeight}px`}
            setOptions={{
              attributesWhitelist: {
                img: "src|alt|width|height|style",
              },
              tagsBlacklist: "script|style",
              zIndex: 200000,
              charCounter: !!maxLength,
              ...(maxLength ? { maxCharCount: maxLength } : {}),
              buttonList: [
                [
                  "undo", "redo", "removeFormat",
                  "font", "fontSize", "formatBlock",
                  "bold", "underline", "italic", "strike", "subscript", "superscript",
                  "fontColor", "hiliteColor", "align", "list", "table", "link",
                  ...(showImageUpdate === true ? ["image"] : []),
                  "codeView"
                ]
              ],
              font: [
                "Inter",
                "Arial",
                "Georgia",
                "Tahoma",
                "Verdana",
                "Times New Roman",
                "Courier New",
              ],
              fontSize: [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36],
              defaultStyle: `font-family:${INTER_FALLBACK}; font-size:${DEFAULT_SIZE}; color:#151515;`,
              defaultTag: "p",
              resizingBar: true,
              enableToolbar: !disabled,
              ...initMCE,
            }}
            onChange={onEditorChange}
            onBlur={rhfOnBlur}
            onFocus={onFocus}
            enableToolbar={!disabled}
            setDefaultStyle={`font-family:${INTER_FALLBACK}; font-size:${DEFAULT_SIZE}; color:#151515;`}
            setContents={defaultValue === undefined || defaultValue === null ? "" : defaultValue}
            defaultValue={defaultValue === undefined || defaultValue === null ? "" : defaultValue}
            onImageUploadBefore={onImageUploadBefore}
          />
        </div>
      </div>

      <FormHelperText className={classes.textErrorForm} id={idError}>
        {isError && error?.message}
      </FormHelperText>
    </Box>
  );
};

export default RichTextEditor;
