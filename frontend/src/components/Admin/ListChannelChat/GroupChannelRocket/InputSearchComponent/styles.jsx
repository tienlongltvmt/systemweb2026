import {makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

//input search
export default makeStyles((theme) => ({
    search: {
        display: 'flex',
        height: '46px !important',
        width: '100%',
        alignItems: 'center',
        fontSize: 14, fontWeight: '400',
        borderWidth: 0,
        borderColor: colors?.borderGray, borderStyle: 'solid', borderRadius: '5px',
        '& focus': {
            borderColor: colors.blueActive,
        },
        '& hover': {
            borderColor: colors.blueActive,
        },
        borderRadius:50,
    },
    container: {
        width: '100%',
        height:46,
        backgroundColor: 'white',
        borderRadius: 5,
        borderWidth: 0,
    },
    iconLeft: {
        width:32,height:32,
        display:'flex',justifyContent:'center',
        alignItems:'center',
        borderWidth:0,
        '&:hover': {
            backgroundColor:'#F5F5F5'
        },
    },
    searchIcon: {
        width: 16, height: 16,
    }
}));