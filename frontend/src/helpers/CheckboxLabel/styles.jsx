import { makeStyles } from '@material-ui/styles';

//collapse component
export default makeStyles((theme) => ({
    checkedCustom: {
        '& .MuiCheckbox-root': {
            padding: 0,
        },
            marginLeft: 0,
            marginRight: 0,
        '& .MuiTypography-body1': {
            fontSize: 14,
            fontWeight: 400,
            color: '#000000',
        },
        '& .MuiFormControlLabel-label': {
            marginLeft: 16,
        }
    },
    disabled:{
        '& .MuiTypography-body1': {
            fontSize: 14,
            fontWeight: 400,
            color: "rgba(0, 0, 0, 0.26)",
        },
    }
}));
