import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        padding: '0px 20px'
    },
    titlePage: {
        fontWeight: 400,
        fontSize: 24,
        color: '#000000'
    },
    contentPage: {
        padding: '45px 25px 0px 18px'
    },
    groupFlex: {
        display: 'flex',
        marginBottom: 15
    },
    boxLeft: {
        width: 110
    },
    boxRight: {
        marginLeft: 60,
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        height: 40,
        width: 539,
        background: '#F5F5F5'
    },
    contentBoxLeft: {
        paddingTop: 10,
        fontSize: 16,
        color: '#000000'
    },
    contentBoxRight: {
        paddingLeft: 20,
        top: '20%',
        paddingTop: 10,
        fontSize: 14,
        fontWeight: 400,
        color: '#666666'
    }


}));