import { makeStyles } from '@material-ui/styles';

//collapse component
export default makeStyles((theme) => ({
    checkedCustom: {
        '& .MuiTypography-body1': {
            fontSize: 14,
            fontWeight: 400,
            color: '#000000',
        },
    },
    disabled:{
        '& .MuiTypography-body1': {
            fontSize: 14,
            fontWeight: 400,
            color: "rgba(0, 0, 0, 0.26)",
        },
    }
}));
