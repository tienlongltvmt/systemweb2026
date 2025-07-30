import { makeStyles } from '@material-ui/styles';

//collapse component
export default makeStyles((theme) => ({
    linkRedirectCSS: {
        textDecoration: 'none',
    },
    boxStyles:{
        height: '100%',
        display:'flex',
        alignItems: 'center',
        backgroundColor: '#F1F1F1',
        textAlign: 'center',
        paddingBottom: 8,
        paddingTop: 8,
        borderRadius: 5,
    },
    numberStyles:{
        fontSize: 40,
        marginLeft: 10,
        minWidth: '20%'
    },
    textStyles:{
        fontSize: 16,
        marginLeft: 10
    }
}));
