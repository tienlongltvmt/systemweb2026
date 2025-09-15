import React from 'react';
import clsx from 'clsx';
import './index.scss';

// ví dụ sdung
/* <Button
  textColor="blue"
  appendStyle='classProp'
>
  Click me
</Button> */

const Button = ({
    variant = 'fill',
    size = 'large',
    disabled = false,
    icon,
    iconPosition = 'left',
    textColor,
    onClick,
    children,
    appendStyle,
    width,
    height,
    type = 'button',
    backgroundColor,
    style = {},
}) => {
    const isIconOnly = !!icon && !children;

    return (
        <button
            type={type}
            className={clsx(
                'btn',
                `btn--${variant}`,
                `btn--${size}`,
                { 'btn--icon-only': isIconOnly },
                appendStyle
            )}
            style={{
                color: textColor,
                width,
                backgroundColor,
                height,
                ...style,
            }}
            disabled={disabled}
            onClick={onClick || (() => {})}
        >
            {icon && iconPosition === 'left' && <img className='btn__icon' src={icon} />}
            {children && <span className='btn__text'>{children}</span>}
            {icon && iconPosition === 'right' && <span className='btn__icon'>{icon}</span>}
        </button>
    );
};

export default Button;
