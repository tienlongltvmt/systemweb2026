import React from 'react';
import Button from '@material-ui/core/Button';              
import useStyles from './styles';

const ButtonActions = (props) => {
    const {
        style, title, iconSvg,iconStyle,onClick,titleStyles,icon,type, disabled} =props;
    const classes = useStyles();
    return (
        <Button 
            className={classes.buttonContainer}
            type={type ? type : 'button'}
            style={style}
            onClick={onClick}
            disabled={disabled}
        >
            <img className={ iconSvg ? classes.iconSvg : ''} style={iconStyle} src={iconSvg ? iconSvg : icon }/>
            <p className={classes.title} style={titleStyles}>{title}</p>
        </Button>
    );
};
export default ButtonActions;