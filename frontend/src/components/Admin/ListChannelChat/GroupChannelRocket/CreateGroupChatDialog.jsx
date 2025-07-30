import React, { useState, useEffect } from "react";
import {
  Box,
  ListItemIcon,
  ListItem,
  Grid,
  Input,
  FormHelperText,
  Checkbox,
  Divider,
} from "@material-ui/core";
import useStyles from "./styles";
import greySearchIcon from "@assets/icon/greySearchIcon.svg";
import DialogComponent from "@helpers/DialogComponent";
import { icons, images } from "@assets/index";
import InputSearchComponent from "./InputSearchComponent";
import { yupResolver } from "@hookform/resolvers/yup";
import { set, useForm } from "react-hook-form";
import * as _ from "lodash";
import { validateEmail } from "@commons/utils";
import { debounce } from "lodash";
import {
  getChatStaffList,
  createChannelRocketChat,
  getListMemberByEmail,
  createDirectRocketChat,
} from "../actions";
import iconLoading from "@assets/icon/iconLoading.svg";
import { convertNameGroup, toastSuccess, toastFail } from "@commons/utils";
import { getAzureUserInfo } from "@commons/storage";
import * as Yup from "yup";
import clsx from "clsx";
import { TYPE_DIALOG } from "../contants";
import { HighlightOff as HighlightOffIcon } from "@material-ui/icons";
import { makeId } from "../../../../commons/utils";
// import RemoveIcon from '@material-ui/icons/Remove';
import "./style.scss";

const validate = {
  name: Yup.string().required("Nhập tên nhóm trao đổi"),
};

function CreateGroupChatDialog(props) {
  const classes = useStyles();
  const {
    content,
    visible,
    onCloseDialog,
    callBackOnSubmit,
    type = TYPE_DIALOG["GROUP_CHAT"],
    dataDirects,
  } = props;

  const [dataAdd, setDataAdd] = useState({
    name: "",
    list_user: [],
  });

  const [isLoading, setIsLoading] = useState(false);
  const [listStaffSearch, setListStaffSearch] = useState([]);
  const [filter, setFilter] = useState({
    limit: 50,
    page: 1,
    // active:true,
    department_id: null,
    name: "",
  });

  const {
    values,
    formState: { errors },
    handleSubmit,
    control,
    watch,
    clearErrors,
    formState: { isValid, touched },
    setError,
    register,
    reset,
    methods,
    getValues,
    setValue,
  } = useForm({
    resolver: yupResolver(
      Yup.object().shape(type === TYPE_DIALOG["GROUP_CHAT"] ? validate : {})
    ),
  });

  const isError = _.get(errors, "name", "");

  useEffect(() => {
    handleGetStaff(filter);
  }, [filter]);

  const handleGetStaff = async (params) => {
    setIsLoading(true);
    const result = await getChatStaffList({ params });
    setIsLoading(false);
    setListStaffSearch(result);
  };

  const handleFilter = () => {
    const azureUserInfo = getAzureUserInfo() || {};
    const { department_id } = azureUserInfo;
    setFilter({
      ...filter,
      department_id: filter.department_id ? null : department_id,
    });
  };

  const handleSearchStaff = (value) => {
    setFilter({ ...filter, name: value });
  };

  const handleCloseDialog = () => {
    clearErrors();
    onCloseDialog();
  };

  const handleChooseVisible = (user) => {
    const currentIndex = dataAdd?.list_user.findIndex(
      (item) => item?.login == user?.login
    );
    let newChecked =
      type === TYPE_DIALOG["GROUP_CHAT"] ? [...dataAdd?.list_user] : [];
    if (currentIndex === -1) {
      newChecked.push(user);
    } else {
      newChecked.splice(currentIndex, 1);
    }
    setValue("list_user", newChecked);
    setDataAdd({
      ...dataAdd,
      list_user: newChecked,
    });
  };

  const handleRemoveUser = (user) => {
    const { list_user = [] } = dataAdd;
    const userFilter = list_user.filter((e) => e.login !== user.login);
    setValue("list_user", userFilter);
    setDataAdd({
      ...dataAdd,
      list_user: userFilter,
    });
  };

  const onChangeDataAdd = (data) => {
    const value = data?.target?.value;
    setValue("name", value);
    isError && clearErrors("name");
    return setDataAdd({
      ...dataAdd,
      name: value,
    });
  };

  const handleClickSave = (data) => {
    const listEmail = [];
    if (
      data?.list_user &&
      Array.isArray(data?.list_user) &&
      data?.list_user.length > 0
    ) {
      data?.list_user.forEach((item) => {
        if (validateEmail(item?.work_email)) {
          listEmail.push(item?.work_email);
        }
      });
    }
    if (type === TYPE_DIALOG["GROUP_CHAT"]) {
      // createGroupChat for new
      handleCreateChannelRocket({
        name: data?.name,
        list_user: listEmail,
      });
    } else {
      handleCreateDirectRocket(listEmail);
    }
  };

  const handleCreateDirectRocket = async (list_user) => {
    try {
      const listUser = await getListMemberByEmail(list_user);
      const members = (listUser && listUser.map((e) => e.username)) || [];
      if (members.length === 0) {
        toastFail("Người dùng không có trên hệ thóng chat.");
        return;
      }
      const result = await createDirectRocketChat({
        usernames: members.join(","),
      });

      if (result && result.success) {
        const findExistRoom = dataDirects.find(e => e._id === result.room.rid);
        if(!findExistRoom) toastSuccess(`Tạo chat với ${members.join(",")}  thành công!`);
        callBackOnSubmit && callBackOnSubmit(type,result);
      }
    } catch (ex) {
      console.log("handleCreateDirectRocket_ex", ex);
    }
  };

  const handleCreateChannelRocket = async ({ name, list_user }) => {
    // const topic = `REQ_${request_id}_${processWork?.name}`
    try {
      const uniqueId = makeId(5);
      const listUser = await getListMemberByEmail(list_user);
      const members = (listUser && listUser.map((e) => e.username)) || [];
      const result = await createChannelRocketChat({
        // name: convertNameGroup(name),
        name: name + '_' + uniqueId,
        description: name,
        members: members,
        readOnly: false,
        extraData: {
          broadcast: false,
          encrypted: false,
          description:name,
        },
      });
      if (
        result &&
        !result.success &&
        result.errorType === "error-duplicate-channel-name"
      ) {
        setError("name", {
          // type:'total',
          message: "Tên nhóm trao đổi đã tồn tại",
        });
      }

      if (result && result.success) {
        toastSuccess("Tạo nhóm  trao đổi thành công!");
        callBackOnSubmit && callBackOnSubmit(type,result);
      }
    } catch (ex) {
      console.log("handleCreateChannelRocket_ex", ex);
    }
  };

  return (
    <>
      <DialogComponent
        openDialog={visible}
        dialogTitle={content}
        onCloseDialog={handleCloseDialog}
        actionOnlySave
        bottomRightTitle={content}
        onClickAdd={handleClickSave}
        onClickSave={handleClickSave}
        handleSubmit={handleSubmit}
        // isDisableSubmit={dataGroupChat.length==5}
        componentChild={
          type === TYPE_DIALOG["GROUP_CHAT"] && (
            <>
              <Grid container className={classes.componentChild}>
                <Grid item md={12} xs={12}>
                  <Box className={classes.boxMargin}>
                    <fieldset className={classes.inputField}>
                      <legend className={classes.titleLegend}>
                        Tên nhóm chat
                      </legend>
                      <Input
                        disableUnderline={true}
                        placeholder="Nhập vào tên nhóm trao đổi"
                        className={classes.contentInput}
                        onChange={onChangeDataAdd}
                        control={control}
                      />
                    </fieldset>
                    <FormHelperText className={classes.textErrorForm}>
                      {isError?.message}
                    </FormHelperText>
                  </Box>
                </Grid>
              </Grid>
              <Divider />
            </>
          )
        }
      >
        <Grid
          container
          className={clsx(classes.blockSearch, "content-group-chat-dialog")}
        >
          <Grid item md={12} xs={12}>
            <Box className={classes.boxMargin}>
              <InputSearchComponent
                widthCustom={"100%"}
                iconCustom={greySearchIcon}
                placeholder="Tìm kiếm theo nhân viên"
                // handleSearch={handleSearchStaff}
                onChangeSearch={debounce(handleSearchStaff, 300)}
              />
            </Box>
            <Box className="box-filter">
              <span
                className={clsx("box-filter-1", {
                  active: !!filter.department_id,
                })}
                onClick={handleFilter}
              >
                Cùng phòng ban
              </span>
            </Box>
          </Grid>
          <Grid item md={12} xs={12}>
            <Box className="container-user">
              <Box className={clsx(classes.listStaff, "box-list-staff")}>
                {listStaffSearch &&
                  Array.isArray(listStaffSearch) &&
                  listStaffSearch.map((staff, index) => (
                    <StaffForm
                      avatar={staff?.avatar_url}
                      name={staff?.name}
                      departmentName={staff?.department_name}
                      login={staff?.login}
                      email={staff?.work_email}
                      uid={staff?.id}
                      isChecked={
                        dataAdd?.list_user.findIndex(
                          (item) => item?.login == staff?.login
                        ) !== -1
                      }
                      onCheck={handleChooseVisible}
                    />
                  ))}
                {!isLoading && listStaffSearch && listStaffSearch.length === 0 && (
                  <FormNoData />
                )}

                {isLoading && (
                  <Box style={{ display: "flex", justifyContent: "center" }}>
                    <img
                      // className={classes.imageShow}
                      src={iconLoading}
                      alt="icon"
                      width={60}
                      height={60}
                    />
                  </Box>
                )}
              </Box>
              {type === TYPE_DIALOG["GROUP_CHAT"] && <Box className="box-list-selected-user">
                {dataAdd?.list_user.map((e) => (
                  <div className="item-selected-user">
                    <img
                      className={classes.imgAvatar}
                      src={
                        e.avatar
                          ? `data:image/jpeg;base64,${e.avatar}`
                          : images?.avatarDefault
                      }
                    />
                    <div className="name-user">{e.name}</div>
                    <HighlightOffIcon onClick={() => handleRemoveUser(e)} />
                  </div>
                ))}
              </Box>}
              
            </Box>
          </Grid>
        </Grid>
      </DialogComponent>
    </>
  );
}

const StaffForm = (props) => {
  const classes = useStyles();
  const {
    uid,
    avatar,
    name,
    departmentName,
    onCheck,
    login,
    email,
    isChecked,
  } = props;
  return (
    <ListItem
      dense
      button
      onClick={() => onCheck({ login, work_email: email, name: name })}
      className={classes.staffInfo}
    >
      <Box display="flex">
        <img
          className={classes.imgAvatar}
          src={
            avatar ? `data:image/jpeg;base64,${avatar}` : images?.avatarDefault
          }
        />
        <div className={classes.formInfoStaff}>
          <Box className={classes.txtNameStaff}>{name}</Box>
          <Box className={classes.txtDepartmentName}>
            {departmentName}
            {email ? ` - ${email}` : ""}
          </Box>
        </div>
      </Box>
      <ListItemIcon>
        <Checkbox
          edge="end"
          icon={
            <img className={classes.checkCircleIcon} src={icons?.checkIcon} />
          }
          checkedIcon={
            <img className={classes.checkCircleIcon} src={icons?.checkedIcon} />
          }
          checked={isChecked}
          tabIndex={1}
          disableRipple
          inputProps={{ "aria-labelledby": name }}
        />
      </ListItemIcon>
    </ListItem>
  );
};
export default CreateGroupChatDialog;

const FormNoData = () => {
  const classes = useStyles();
  return (
    <div className={classes.divNoData}>
      <img
        style={{
          width: 70,
          height: 60,
        }}
        src={images?.noData}
      />
    </div>
  );
};
