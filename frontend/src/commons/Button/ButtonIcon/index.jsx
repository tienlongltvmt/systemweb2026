import React, { useState } from 'react';
import { icons } from '@assets/index';
import useStyles from './styles';
import { Button, Box } from '@material-ui/core';

const ButtonIcon = (props) => {
    const {
        iconSvg,
        onClick,
        titleTooltip,
        type,
        iconStyles,
        buttonStyles,
        total,
        isDisabled = false, // Neu can style lai
    } = props;
    const classes = useStyles();
    const [showTooltip, setShowTooltip] = useState(false);

    return (
        <Box position={'relative'} display={'inline-flex'}>
            <Button
                disabled={isDisabled}
                classes={{ root: classes.widthBtn }}
                onClick={onClick}
                onMouseEnter={() => !isDisabled && setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                onFocus={() => !isDisabled && setShowTooltip(true)}
                onBlur={() => setShowTooltip(false)}
                style={buttonStyles}
            >
                <img style={iconStyles} src={iconSvg} />
                {total !== undefined && <span className={classes.subElm}>{total}</span>}
            </Button>
            {showTooltip && titleTooltip && (
                <div
                    style={{
                        position: 'absolute',
                        top: 'calc(100% + 10px)',
                        left: '0',
                        // transform: 'translateX(-50%)',
                        background: '#FFFFFF',
                        color: '#3A3F45',
                        padding: '8px 12px',
                        borderRadius: 12,
                        fontSize: 14,
                        fontWeight: 500,
                        lineHeight: 1.2,
                        zIndex: 2000,
                        pointerEvents: 'none',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
                        border: '1px solid rgba(0,0,0,0.06)'
                    }}
                >
                    {titleTooltip}
                </div>
            )}
        </Box>
    );
};

export default ButtonIcon;
