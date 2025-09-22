import React from 'react';
import { Popover as MuiPopover, Paper } from '@material-ui/core';
import clsx from 'clsx';
import './index.scss';

/**
 * Common Popover component that wraps Material-UI Popover with additional functionality
 * 
 * @example
 * ```jsx
 * <Popover
 *   open={isOpen}
 *   anchorEl={anchorEl}
 *   onClose={handleClose}
 *   anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
 *   transformOrigin={{ vertical: 'top', horizontal: 'left' }}
 *   minWidth={200}
 *   marginTop={8}
 * >
 *   <div>Popover content</div>
 * </Popover>
 * ```
 */
const Popover = ({
    /** Whether the popover is open */
    open = false,
    /** The element that the popover is anchored to */
    anchorEl = null,
    /** Callback fired when the popover is closed */
    onClose,
    /** The content to be displayed inside the popover */
    children,
    /** The anchor point for the popover */
    anchorOrigin = undefined,
    /** The transform origin for the popover */
    transformOrigin = {
        vertical: 'top',
        horizontal: 'left',
    },
    /** Minimum width of the popover */
    minWidth = 250,
    /** Top margin of the popover */
    marginTop = 8,
    /** Additional CSS class name */
    className,
    /** Additional inline styles */
    appendStyle,
    /** Whether to wrap content in a Paper component */
    showPaper = true,
    /** Padding for the Paper component when showPaper is true */
    paperPadding = '28px 24px',
    /** The anchor position for the popover */
    anchorPosition = undefined,
    /** The anchor reference for the popover */
    anchorReference = undefined,
}) => {
    /**
     * Paper props configuration for the popover
     * @type {Object}
     */
    const paperProps = {
        style: {
            marginTop: marginTop,
            minWidth: minWidth,
            boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
            ...appendStyle,
        }
    };

    return (
        <MuiPopover
            open={open}
            anchorEl={anchorEl}
            onClose={onClose}
            anchorOrigin={anchorOrigin}
            transformOrigin={transformOrigin}
            PaperProps={paperProps}
            className={clsx('common-popover', className)}
            anchorPosition={anchorPosition}
            anchorReference={anchorReference}
        >
            {showPaper ? (
                <Paper style={{ padding: paperPadding }}>
                    {children}
                </Paper>
            ) : (
                children
            )}
        </MuiPopover>
    );
};

export default Popover;
