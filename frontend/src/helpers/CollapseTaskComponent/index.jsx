import React from 'react';
import { Collapse, Box, Typography, Grid } from '@material-ui/core';
import useStyles from './styles';
import { colors } from '@constants/colors';
import { icons } from '@assets/index';
import Checkbox from '@newCommon/Checkbox';

const CollapseTaskComponent = (props) => {
    const {
        defaultShow,
        dataListTask,
        iconPlus,
        newCmsFunc = false,
        isShowCheckbox = false,
        isShowDetail = true,
        children,
        title,
        titleActions,
        actionsRight,
        onHandleActionRight,
        actionButton,
        viewRight,
        style,
        marginBottomTitle
    } = props;
    const [showDetail, setShowDetail] = React.useState(defaultShow);

    const handleClickShow = () => {
        setShowDetail(!showDetail);
    };

    const onChangeChecked = (event) => {
        console.log('onChangeChecked, ');
        event.stopPropagation(); // 🔒 Ngăn sự kiện lan ra Box
    };

    const classes = useStyles();
    return (
        <React.Fragment>
            <Box
                style={{
                    width: '100%',
                    height: 28,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: actionsRight || actionButton ? 'space-between' : 'flex-start',
                    ...style,
                }}
            >
                {newCmsFunc ? (
                    <Box
                        style={{
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <Box
                            style={{
                                width: '100%',
                                display: 'flex',
                                justifyContent: 'start',
                                alignItems: 'center',
                                marginBottom: marginBottomTitle
                            }}
                            onClick={handleClickShow}
                        >
                            {isShowCheckbox && (
                                <Checkbox checked={true} onChange={onChangeChecked} />
                            )}
                            <Typography
                                style={{
                                    fontSize: isShowCheckbox ? 16 : 20,
                                    fontWeight: '600',
                                    color: '#151515',
                                    cursor: 'pointer',
                                }}
                            >
                                {title}
                            </Typography>
                        </Box>

                        {isShowDetail ? (
                            <img
                                style={{
                                    width: 10,
                                    height: 6,
                                    marginRight: 11,
                                    transform: showDetail ? 'rotate(180deg)' : 'rotate(0deg)',
                                    cursor: 'pointer',
                                }}
                                className={classes?.animatedItem}
                                src={showDetail ? icons?.arrowDown : icons?.arrowDown}
                                onClick={handleClickShow}
                            />
                        ) : (
                            <Box />
                        )}
                    </Box>
                ) : (
                    <Box
                        style={{
                            display: 'flex',
                            float: 'left',
                            alignItems: 'center',
                            cursor: 'pointer',
                            justifyContent: 'space-between',
                            width: '100%',
                        }}
                        onClick={handleClickShow}
                    >
                        {iconPlus ? (
                            <img
                                style={{ width: 15, height: 15, marginRight: 11 }}
                                src={showDetail ? icons?.hiddenIcon : icons?.showIcon}
                            />
                        ) : (
                            <></>
                        )}
                        <Typography
                            style={{
                                fontSize: 20,
                                fontWeight: '600',
                                color: '#151515',
                                lineHeight: '140%',
                            }}
                        >
                            {title}
                        </Typography>
                        <img
                            style={{
                                width: 10,
                                height: 6,
                                marginRight: 11,
                                transform: showDetail ? 'rotate(180deg)' : 'rotate(0deg)',
                            }}
                            className={classes?.animatedItem}
                            src={showDetail ? icons?.arrowDown : icons?.arrowDown}
                        />
                    </Box>
                )}

                {actionsRight && (
                    <Box className={classes.groupButtonTitleRight} onClick={onHandleActionRight}>
                        <Typography
                            style={{
                                fontSize: 14,
                                fontWeight: '400',
                                color: colors?.blue,
                            }}
                        >
                            {titleActions}
                        </Typography>
                    </Box>
                )}
                {viewRight && <Box>{viewRight()}</Box>}
                {actionButton && (
                    <Box className={classes.groupButtonTitleRight} onClick={onHandleActionRight}>
                        {actionButton}
                    </Box>
                )}
            </Box>
            <Collapse in={showDetail} timeout={800}>
                {children}
            </Collapse>
        </React.Fragment>
    );
};

export default CollapseTaskComponent;
