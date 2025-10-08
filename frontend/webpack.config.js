const webpack = require('webpack');
const HtmlPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const { InjectManifest } = require('workbox-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
const path = require('path');
const dotenv = require('dotenv');
const env = dotenv.config().parsed;

module.exports = {
    mode: process.env.NODE_ENV ? process.env.NODE_ENV : 'development',
    entry: {
        bundle: './src/index.jsx',
    },
    output: {
        path: path.resolve(__dirname, 'build'),
        filename: 'index.[name].[contenthash].js',
        clean: true,
    },
    module: {
        rules: [
            {
                test: /\.(js|jsx)$/,
                exclude: /node_modules/,
                use: [
                    {
                        loader: 'babel-loader',
                    },
                ],
            },
            {
                test: /\.html$/,
                use: [
                    {
                        loader: 'html-loader',
                    },
                ],
            },
            {
                test: /\.(png|jpe?g|gif|ico)$/i,
                use: [
                    {
                        loader: 'file-loader',
                        options: {
                            name: '[name].[hash].[ext]',
                            outputPath: 'assets/images',
                            publicPath: 'assets/images',
                        },
                    },
                ],
            },
            {
                test: /\.svg$/i,
                use: [
                    {
                        loader: 'file-loader',
                        options: {
                            name: '[name].[hash].[ext]',
                            outputPath: 'assets/images',
                            publicPath: 'assets/images',
                        },
                    },
                ],
            },
            {
                test: /\.(woff|woff2|eot|ttf|otf)$/,
                use: [
                    {
                        loader: 'file-loader',
                        options: {
                            name: '[name].[hash].[ext]',
                            outputPath: 'assets/fonts',
                            publicPath: 'assets/fonts',
                        },
                    },
                ],
            },
            {
                test: /\.s[ac]ss$|\.css$/i,
                use: [MiniCssExtractPlugin.loader, 'css-loader', 'sass-loader'],
            },
            {
                test: /\.(pdf|wav|mp3)$/,
                use: [
                    {
                        loader: 'file-loader',
                        options: {
                            name: '[name].[hash].[ext]',
                            outputPath: 'assets/media',
                            publicPath: 'assets/media',
                        },
                    },
                ],
            },
            {
                test: /\.m?js/,
                resolve: {
                    fullySpecified: false,
                },
            },
        ],
    },
    plugins: [
        new webpack.ProvidePlugin({
            process: 'process/browser',
            Buffer: ['buffer', 'Buffer'],
        }),
        new HtmlPlugin({
            filename: 'index.html',
            template: './src/index.html',
            favicon: './src/assets/favicon.ico',
        }),
        new MiniCssExtractPlugin(),
        new CleanWebpackPlugin(),
        new webpack.DefinePlugin({
            'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
            'process.env.URL_API': JSON.stringify(process.env.URL_API),
            'process.env.URL_CHAT_API': JSON.stringify(process.env.URL_CHAT_API),
            'process.env.DB_NAME': JSON.stringify(process.env.DB_NAME),
            'process.env.CLIENT_ID': JSON.stringify(process.env.CLIENT_ID),
            'process.env.TENANT_ID': JSON.stringify(process.env.TENANT_ID),
            'process.env.REDIRECT_URL': JSON.stringify(process.env.REDIRECT_URL),
            'process.env.FIREBASE_API_KEY': JSON.stringify(process.env.FIREBASE_API_KEY),
            'process.env.FIREBASE_AUTH_DOMAIN': JSON.stringify(process.env.FIREBASE_AUTH_DOMAIN),
            'process.env.FIREBASE_PROJECT_ID': JSON.stringify(process.env.FIREBASE_PROJECT_ID),
            'process.env.FIREBASE_STORAGE_BUCKET': JSON.stringify(
                process.env.FIREBASE_STORAGE_BUCKET
            ),
            'process.env.FIREBASE_MESSAGING_SENDER_ID': JSON.stringify(
                process.env.FIREBASE_MESSAGING_SENDER_ID
            ),
            'process.env.FIREBASE_APP_ID': JSON.stringify(process.env.FIREBASE_APP_ID),
            'process.env.FIREBASE_MEASUREMENT_ID': JSON.stringify(
                process.env.FIREBASE_MEASUREMENT_ID
            ),
            'process.env.FIREBASE_KEY_PAIR': JSON.stringify(process.env.FIREBASE_KEY_PAIR),
            'process.env.URL_SOCKET_CHAT': JSON.stringify(process.env.URL_SOCKET_CHAT),
            'process.env.SYSTEMZ_URL_API': JSON.stringify(process.env.SYSTEMZ_URL_API),
            'process.env.TINY_MCE_KEY': JSON.stringify(process.env.TINY_MCE_KEY),
            'process.env.ENABLE_WEBSOCKET': JSON.stringify(process.env.ENABLE_WEBSOCKET),
        }),
        new CopyPlugin({
            patterns: [{ from: './src/public/firebase-messaging-sw.js', to: '' }],
        }),
        new InjectManifest({
            swSrc: './src/public/firebase-messaging-sw.js',
            swDest: 'sw.js',
        }),
        new BundleAnalyzerPlugin({
            analyzerMode: 'static', // Generates a static report
            openAnalyzer: false, // Automatically open the report in your default browser
        }),
    ],
    devServer: {
        port: process.env.PORT,
        open: true,
        disableHostCheck: true,
        historyApiFallback: true,
        overlay: true,
        stats: 'minimal',
        inline: true,
        compress: true,
        contentBase: '/',
    },
    optimization: {
        splitChunks: {
            chunks: 'all',
            minSize: 20000,
            maxSize: 500000,
            minChunks: 1,
            maxAsyncRequests: 30,
            maxInitialRequests: 30,
            automaticNameDelimiter: '~',
            cacheGroups: {
                defaultVendors: {
                    test: /[\\/]node_modules[\\/]/,
                    priority: -10,
                    reuseExistingChunk: true,
                    enforce: true,
                },
                common: {
                    name: 'common',
                    minChunks: 2,
                    priority: -20,
                    reuseExistingChunk: true,
                    enforce: true,
                },
                styles: {
                    name: 'styles',
                    test: /\.s?css$/,
                    chunks: 'all',
                    minChunks: 1,
                    reuseExistingChunk: true,
                    enforce: true,
                },
            },
        },
        runtimeChunk: 'single',
    },
    devtool: process.env.DEV_TOOL ? process.env.DEV_TOOL : 'eval-cheap-source-map',
    resolve: {
        fallback: {
            fs: false,
            crypto: false,
        },
        modules: ['node_modules'],
        extensions: ['.js', '.jsx', '*', '.scss', '.css'],
        alias: {
            process: 'process/browser',
            stream: 'stream-browserify',
            zlib: 'browserify-zlib',
            '@components': path.resolve(__dirname, './src/components'),
            '@assets': path.resolve(__dirname, './src/assets'),
            '@commons': path.resolve(__dirname, './src/commons'),
            '@constants': path.resolve(__dirname, './src/constants'),
            '@containers': path.resolve(__dirname, './src/containers'),
            '@helpers': path.resolve(__dirname, './src/helpers'),
            '@hook': path.resolve(__dirname, './src/hook'),
            '@services': path.resolve(__dirname, './src/services'),
            '@actions': path.resolve(__dirname, './src/services/actions'),
            '@apis': path.resolve(__dirname, './src/services/apis'),
            '@reducers': path.resolve(__dirname, './src/services/reducers'),
            '@redux': path.resolve(__dirname, './src/services/redux'),
            '@sagas': path.resolve(__dirname, './src/services/sagas'),
            '@types': path.resolve(__dirname, './src/services/types'),
            '@i18n': path.resolve(__dirname, './src/i18n'),
            '@locales': path.resolve(__dirname, './src/locales'),
            '@newCommon': path.resolve(__dirname, './src/newCommon'),
        },
    },
};
