//created by vandao 06/04/2022
import { TextFieldDefault } from '@helpers/';
import { Box, Button, Checkbox, FormControlLabel } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';
import ExportPdfComponent from '@components/Admin/DetailBusiness/ExportPdf';
import iconChecked from '@assets/icon/iconChecked.svg';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import { useParams } from 'react-router';
import GroupButton from '@helpers/GroupButton';

const Footer = (props) => {
    // class style
    const classes = useStyles();
    // props state
    const {
        handleSaveTemplate,
        handleActionNewButton,
        processWork,
        getValues,
        isDisabled,
        listActions,
        list,
        handleButtonCancel,
        control,
        handleCreateNewTeamplate
    } = props;
    // button default
    const { ButtonOutLine, ButtonAccept, ButtonReject } = GroupButton;
    // id detail
    const { id } = useParams();
    // check style
    const checkRenderStyle = (key) => {
        if (key === 'action_reassign') {
            return styles.btnAssignment;
        }
        if (
            key === 'start_request_receipt' ||
            key === 'action_wait_done' ||
            key === 'completed10' ||
            key === 'start_request' ||
            key === 'action_done' ||
            key === 'cancel' ||
            key === 'edit' ||
            key === 'download_report'
        ) {
            return styles.btnReceive;
        }
        if (key === 'action_validation') {
            return styles.btnBack;
        }
        if (key === 'refuseApproved' || key === 'action_reject') {
            return styles.btnReject;
        }
        if (key === 'reject_done') {
            return styles.btnRefuseCompleted;
        }
        if (key === 'confirm_done') {
            return styles.btnConfirmCompleted;
        }
        if (
            key === 'invite_reviews' ||
            key === 'waittingRate' ||
            key === 'waitingApprove' ||
            key === 'personal_reviews'
        ) {
            return styles.btnWaiting;
        }
        return styleButton;
    };
    // schedule button
    const renderButtonEditSchedule = () => {
        return (
            dataDetail?.active &&
            dataDetail?.create_user?.id === userInfoAruze.uid && (
                <>
                    <ButtonOutLine
                        title="Hủy Bỏ"
                        styleCustom={styleCustomOutline}
                        onClick={handleCancelSchedule}
                    />
                    <Button
                        style={styleCustomSubmit}
                        // type="submit"
                        onClick={handleRedirectUpdateSchedule}
                    >
                        Chỉnh sửa
                    </Button>
                </>
            )
        );
    };
    // button normal
    const renderGroupButton = () => {
        return (
            <>
                {!id && (
                    <ButtonOutLine
                        title="Hủy bỏ"
                        styleCustom={styleCustomOutlineNoId}
                        onClick={() => handleCancel()}
                    />
                )}
                {id && !isDisabled && (
                    <ButtonOutLine
                        title="Hủy chỉnh sửa"
                        styleCustom={styleCustomOutline}
                        onClick={() => handleButtonCancel()}
                    />
                )}
                {id && !!isDisabled && (
                    <Box
                        className={classes.divBtn}
                        style={{
                            display: listActions?.length > 0 ? '' : 'none',
                        }}
                    >
                        {listActions &&
                            listActions.map((item, index) => {
                                const styleButtonApi = {
                                    color: item?.light_mode?.label_color,
                                    backgroundColor: item?.light_mode?.bg_color,
                                    border:
                                        item?.light_mode?.border_color &&
                                        item?.light_mode?.border_color !== ''
                                            ? `1px solid ${item?.light_mode?.border_color}`
                                            : '',
                                };
                                handleActionNewButton;
                                return (
                                    <>
            
                                            <ButtonCustom
                                                titleButton={item?.name}
                                                style={{
                                                    ...checkRenderStyle(
                                                        item.key
                                                    ),
                                                    ...styleButtonApi,
                                                }}
                                                onClick={() =>
                                                    handleActionNewButton(
                                                        item.key
                                                    )
                                                }
                                            />
                                    </>
                                );
                            })}
                    </Box>
                )}
                {id && !isDisabled && (
                    <ButtonAccept
                        title={'Lưu'}
                        styleCustom={styleCustom}
                        type="submit"
                    />
                )}
                {!id && (
                    <>
                        <ButtonAccept
                            title={'Lưu bản nháp'}
                            styleCustom={styleCustomStartRequest}
                            type="submit"
                        />
                        <ButtonAccept
                            title={'Lưu và gửi'}
                            styleCustom={styleCustom}
                            type="submit"
                            onClick={() => setValue('start', 'start')}
                        />
                    </>
                )}
                {id &&
                processWork &&
                processWork?.type === 'cms' &&
                isParent === true &&
                // (userLogged === processWork.user_id ? true : false)
                // &&
                list.length &&
                (!processWork?.started ||
                processWork?.closed ||
                (isParent && !processWork?.flag_reject) ||
                processWork?.flag_reject
                    ? true
                    : false) ? (
                    <ExportPdfComponent listSubTaskSort={list || []} />
                ) : null}
            </>
        );
    };
    return (
        <div className={classes.footer}>
            <div className={classes.checkboxFooter}>
                {!id || (id && !processWork?.last_approval_request) ? (
                    <>
                            <Box className={classes.boxMargin}>
                                <TextFieldDefault
                                    isNoLabel={true}
                                    placeholder="Tên biểu mẫu"
                                    control={control}
                                    name="name_clone"
                                    maxLength={50}
                                />
                            </Box>
                            <Button style={{
                                border:"1px solid #007FFF",
                                borderRadius: 4,
                                width:120,
                                height:36,
                                color:"#007FFF",
                                fontWeight: 400,
                                fontSize: 14,
                                lineHeight: "16px",
                            }} onClick={handleCreateNewTeamplate}>Lưu bản mẫu</Button>
                    </>
                ) : null}
            </div>
            <Box className={classes.groupButton}>
                {renderGroupButton()}
            </Box>
        </div>
    );
};

export default Footer;

const ButtonCustom = (props) => {
    const { titleButton, style, onClick, isDisable } = props;

    return (
        <Button disabled={isDisable} onClick={onClick} style={style}>
            {titleButton}
        </Button>
    );
};

const styleButton = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '10px 16px',
    fontStyle: 'normal',
    fontWeight: 'normal',
    fontSize: 14,
    lineHeight: '16px',
    minWidth: 70,
    height: 36,
    borderRadius: 4,
};

const styles = {
    btnAssignment: {
        ...styleButton,
        width: 120,
    },
    btnReceive: {
        ...styleButton,
        width: 120,
        outline: 'none',
        border: 'none',
    },
    btnReject: {
        ...styleButton,
        width: 120,
    },
    btnBack: {
        ...styleButton,
        width: 120,
    },
    btnRefuseCompleted: {
        ...styleButton,
        color: '#EB5757',
        width: 162,
    },
    btnConfirmCompleted: {
        ...styleButton,
        outline: 'none',
        bordwidth: 120,
    },
    btnWaiting: {
        ...styleButton,
        width: 162,
        outline: 'none',
        border: 'none',
    },
};

const styleCustom = {
    button: {
        width: 120,
        background: 'rgb(255, 194, 14)',
        height: 36,
    },
    title: {
        color: '#ffffff',
    },
};
const styleCustomSubmit = {
    background: '#FFFFFF',
    border: '1px solid #4C8BFF',
    color: '#4C8BFF',
    width: 120,
    height: 36,
};
const styleCustomOutline = {
    button: {
        padding: '10px 16px !important',
        border: '1px solid #EB5757',
        width: 131,
        height: 36,
        marginLeft: 0,
    },
    title: {
        color: '#EB5757',
    },
};
const styleCustomOutlineNoId = {
    button: {
        padding: '10px 16px !important',
        border: '1px solid #EB5757',
        width: 120,
        height: 36,
        marginLeft: 0,
    },
    title: {
        color: '#EB5757',
    },
};
const styleCustomStartRequest = {
    button: {
        border: '1px solid  #4C8BFF',
        width: '132px !important',
        background: '#fff',
        height: 36,
        padding: 0,
    },
    title: {
        color: '#4C8BFF',
    },
};
