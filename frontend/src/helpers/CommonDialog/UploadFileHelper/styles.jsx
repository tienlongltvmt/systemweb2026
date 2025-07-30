import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        padding: '0px 20px'
    },
    fieldsetCustom: {
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        height: 40
    },
    titleLegend: {
        fontSize: 10,
        fontWeight: 400,
        color: '#999999',
    },
    boxAttachment: {
        float: 'right',
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        marginTop: -6,
        marginRight: -12,
        height: 40,
        width: 108,
        backgroundColor: '#E7E7E7'
    },
    titleChooseFile: {
        textAlign: 'center',
        padding: '10px 0px',
        fontWeight: 400,
        fontSize: 14
    },
    boxFile: {
        cursor: 'pointer',
    },
    groupFile: {
        display: 'flex',
        marginBottom: 10
    },
    nameFile: {
        fontSize: 12,
        fontWeight: 500,
        color: '#75A7FB'
    },
    nameFileError: {
        fontSize: 12,
        fontWeight: 500,
        color: '#ee0808'
    },
    iconClose: {
        marginLeft: 20
    },
}));