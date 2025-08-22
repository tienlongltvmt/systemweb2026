import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    detailContact: {
        position: 'relative',
        backgroundColor: '#F6F6F6',
        borderRadius: 28,
        padding: '40px 48px 24px 48px',
        margin: '150px 50px 0px 50px',
        minHeight: 'calc(100vh - 160px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
    },
    header: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: 24,
    },
    avatarMain: {
        width: 100,
        height: 100,
        borderRadius: '50%',
        border: '3px solid #fff',
        objectFit: 'cover',
        backgroundColor: '#f0f0f0',
        position: 'absolute',
        top: -50,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 2,
    },
    name: {
        color: '#111',
        fontSize: 18,
        fontWeight: 600,
    },
    nameRow: {
        marginTop: 20,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
    },
    verifiedIcon: {
        width: 20,
        height: 20,
    },
    positionRow: {
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        marginTop: 4,
    },
    position: {
        fontSize: 14,
        color: '#666',
    },
    btnEmail: {
        backgroundColor: '#005FAF',
        color: '#fff',
        border: 'none',
        borderRadius: 8,
        padding: '8px 16px',
        cursor: 'pointer',
        fontWeight: 500,
        maxWidth: 144,
        maxHeight: 44
    },
    body: {
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        backgroundColor: '#FFFFFF',
        borderRadius: 28,
        minHeight: 'calc(100vh - 340px)',
        [theme.breakpoints.down('1280')]: {
            gridTemplateColumns: '1fr',
        },
    },
    leftCol: {
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
    },
    rightCol: {
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '62vh',
        overflowY: 'auto',
        minWidth: '50vh',
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: '10px 14px',
        wordBreak: 'break-word',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 600,
        color: '#151515',
        paddingBottom: 8,
    },
    titleInfo: {
        flex: 1,
        fontSize: 16,
        fontWeight: 400,
        color: '#64768B',
    },
    wrapInfo:{
      paddingTop: 15,
    },
    textInfo: {
        flex: 2,
        fontSize: 16,
        color: '#151515',
        fontWeight: 500,
    },
    scrollBox: {
        overflowY: 'auto',
    },
}));
