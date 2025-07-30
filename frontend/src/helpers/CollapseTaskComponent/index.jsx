import React from 'react';
import { Collapse, Box, Typography, Grid } from '@material-ui/core';
import useStyles from './styles';
import { colors } from '@constants/colors';
import { icons } from '@assets/index';

const CollapseTaskComponent = (props) => {
    const {
        defaultShow,
        dataListTask,
        iconPlus,
        children,
        title,
        titleActions,
        actionsRight,
        onHandleActionRight,
        actionButton,
        viewRight,
    } = props;
    const [showDetail, setShowDetail] = React.useState(defaultShow);

    const handleClickShow = () => {
        setShowDetail(!showDetail);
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
                }}
            >
                <Box
                    style={{
                        display: 'flex',
                        float: 'left',
                        alignItems: 'center',
                    }}
                    onClick={handleClickShow}
                >
                    {iconPlus ? (
                        <img
                            style={{ width: 15, height: 15, marginRight: 11 }}
                            src={showDetail ? icons?.hiddenIcon : icons?.showIcon}
                        />
                    ) : (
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
                    )}
                    <Typography
                        style={{
                            fontSize: 14,
                            fontWeight: '500',
                            color: '#000000',
                            fontFamily: 'Roboto',
                        }}
                    >
                        {title}
                    </Typography>
                </Box>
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
