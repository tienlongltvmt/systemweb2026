import React, { useState, useEffect, useCallback } from 'react';
import Button from '@material-ui/core/Button';
import useStyles from './styles';
import { Box, CircularProgress, Typography } from '@material-ui/core';
import { Tooltip } from '@mui/material';
import debounce from 'lodash/debounce';

const ButtonContainer = (props) => {
    const {
        type,
        title,
        onClick,
        disabled,
        isLoading, // nếu cần thêm trạng thái loading khi call api
        style,
        styleTitle, // style lại nếu cần
        preIcon,
        showTooltip,
    } = props;
    const classes = useStyles();
    const [isMobile, setIsMobile] = useState(false);
    const [isTooltipOpen, setIsTooltipOpen] = useState(false);

    // Kiểm tra nếu là thiết bị di động
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth <= 768);
        };
        
        // Kiểm tra khi component mount
        checkMobile();
        
        // Thêm listener cho sự kiện resize
        window.addEventListener('resize', checkMobile);
        
        // Cleanup listener khi unmount
        return () => {
            window.removeEventListener('resize', checkMobile);
        };
    }, []);

    const handleTooltipOpen = () => {
        if (isMobile) {
            setIsTooltipOpen(true);
            // Tự đóng tooltip sau 1.5 giây trên mobile
            setTimeout(() => {
                setIsTooltipOpen(false);
            }, 1500);
        }
    };


    const renderButton = () => {
        return (
             <Button
                className={classes.container}
                onClick={(e) => {
                    if (isMobile && showTooltip) {
                        // Nếu là mobile và showTooltip = true, hiển thị tooltip trước khi thực hiện onClick
                        handleTooltipOpen();
                        // Delay onClick để người dùng kịp đọc tooltip
                        setTimeout(() => {
                            onClick && onClick(e);
                        }, 300);
                    } else {
                        // Trên desktop thì hoạt động bình thường
                        onClick && onClick(e);
                    }
                }}
                style={style}
                variant='contained'
                disableElevation
                type={type}
                disabled={disabled}
                onTouchStart={showTooltip ? handleTooltipOpen : undefined}
            >
                <Box style={{ display: 'flex', alignItems: ' center', gap: '4px' }}>
                    {preIcon && preIcon}
                    <Typography className={classes.title} style={styleTitle}>
                        {title}
                    </Typography>
                    {isLoading && (
                        <Box
                            sx={{
                                paddingLeft: 5,
                                display: 'flex',
                                justifyContent: 'center',
                                width: 20,
                                height: 20,
                                alignItems: 'center',
                            }}
                        >
                            <CircularProgress style={{ width: 20, height: 20 }} />
                        </Box>
                    )}
                </Box>
            </Button>
        );
    };

    return (
        <>
            {showTooltip ? (
                <Tooltip 
                    title={title} 
                    open={isMobile ? isTooltipOpen : undefined}
                    PopperProps={{
                        disablePortal: true,
                        sx: { 
                            zIndex: 9999, 
                            maxWidth: '200px',
                            // Đảm bảo tooltip hiển thị trên mobile
                            '& .MuiTooltip-tooltip': {
                                fontSize: '14px',
                                padding: '8px 12px',
                            }
                        }
                    }}
                    placement="top"
                >
                    {renderButton()}
                </Tooltip>
            ) : (
                renderButton()
            )}
        </>
    );
};
export default ButtonContainer;
