import { makeStyles } from '@material-ui/styles';
export default makeStyles((theme) => ({
    headerPaperStyles:{
        display:'flex',
        justifyContent: 'space-between',
        height: 50
        // marginTop: -30
       
    },
    stylesTitle:{
        textAlign: 'top !important',
        fontSize: 18,
        fontWeight: 400,
        color: 'black'
    },
    selectStyles:{
        alignSelf: 'center',
        width: 150,
        '& .select__indicator-separator': {
            background: 'none'
        },
    }
}));
