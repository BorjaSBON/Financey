import { useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View, ActivityIndicator } from 'react-native';
import { PieChart, BarChart } from 'react-native-gifted-charts';

import { Values } from '@constants/values';

import { ThemeColors } from '@theme/colors';
import { useTheme } from '@theme/useTheme';
import { useLanguage } from '@language/useLanguage';
import { useCurrency } from '@currency/useCurrency';

import { ThemedText } from '@ui/themed-text';

import { useTransactions } from '@/src/hooks/useTransactions';

import { InfoTooltip } from '@components/common/info-tooltip';

interface Props {
    // Variables
    year: number,
    month: number,
    type: 'income' | 'expense',
}

const CategoriesCharts = ({ year, month, type }: Props) => {
    // Theme
    const { colors } = useTheme();
    const styles = createStyles(colors);
    
    // Traductions
    const { languages } = useLanguage();
    
    // Currency
    const { currencyInfo } = useCurrency();

    // Functions
    function ReadableNumber(value: number) {
        return (value / 100).toLocaleString('de-DE').replace(',', '\'');
    }

    function interpolateColor(factor: number): string {
        const start = type == 'expense' ? colors.chartNegativeRange.replace('#', '') : colors.chartPositiveRange.replace('#', '');
        const end = type == 'expense' ? colors.negative.replace('#', '') : colors.positive.replace('#', '');

        const startRGB = [
            parseInt(start.substring(0, 2), 16),
            parseInt(start.substring(2, 4), 16),
            parseInt(start.substring(4, 6), 16),
        ];

        const endRGB = [
            parseInt(end.substring(0, 2), 16),
            parseInt(end.substring(2, 4), 16),
            parseInt(end.substring(4, 6), 16),
        ];

        const result = startRGB.map((startValue, index) => {
            const value = Math.round(startValue + (endRGB[index] - startValue) * factor);
            return value.toString(16).padStart(2, '0');
        });

        return `#${result.join('')}`;
    }

    // Database
    const { getCategoriesAmount, loadingTransactions } = useTransactions();

    // Categories amounts
    const [chartPieData, setChartPieData] = useState<any[]>([]);
    const [chartBarData, setChartBarData] = useState<any[]>([]);

    // Active category and amount
    const [categoryPressed, setCategoryPressed] = useState<string>('');
    const [amountPressed, setAmountPressed] = useState<number>(0)

    useEffect(() => {
        const loadCategoriesAmount = async () => {
            try {
                const categoriesAmount = await getCategoriesAmount(year, month, type);
                
                let dataDonutProcessed:any[] = [];
                let dataBarProcessed:any[] = [];

                categoriesAmount.forEach((element, index) => {
                    dataDonutProcessed.push({ value: element.amount, label: element.category, color: interpolateColor((index + 1) / categoriesAmount.length) });
                    dataBarProcessed.push({
                        value: element.amount / 100,
                        label: element.category,
                        spacing: 10,
                        labelTextStyle: styles.horizontalLabelText,
                        frontColor: interpolateColor((index + 1) / categoriesAmount.length),
                    });
                });

                const totalAmount = dataDonutProcessed.reduce((sum, item) => sum + item.value, 0);

                setChartPieData(dataDonutProcessed);
                setChartBarData(dataBarProcessed);

                setAmountPressed(totalAmount);
                setCategoryPressed(languages['total']);
            } catch (error) {
                console.log('Error while loading categories data:', error);
            }
        };

        loadCategoriesAmount();
    }, [getCategoriesAmount, year, month, type]);

    // Bar chart parameters
    const BAR_WIDTH = 8;
    const BAR_SPACING = 10;
    const INITIAL_SPACING = 2.5;
    const END_SPACING = 12.5;
    const Y_LABEL_WIDTH = 30;

    // Extension of the axis of the categories
    const categoriesExtent = INITIAL_SPACING + (chartBarData.length + 3) * (BAR_WIDTH + BAR_SPACING) + END_SPACING;
    
    // Calculate the width of the container
    const [containerWidth, setContainerWidth] = useState(0);

    const handleLayout = (e: LayoutChangeEvent) => setContainerWidth(e.nativeEvent.layout.width);

    // Check if the transactions are laoded
    if (loadingTransactions || !chartPieData) {
        return <View style={ styles.container }><ActivityIndicator /></View>;
    }

    return (
        <View style={ styles.container }>
            <View style={ styles.containerDonut }>
                <View style={ styles.infoTip }>
                    <InfoTooltip title={ languages['categoriesPie'] } description={ languages['categoriesPieDescription'] }/>
                </View>

                <PieChart
                    key={ `categories-pie-${year}-${month}-${type}-${JSON.stringify(chartPieData)}` }
                    data={ chartPieData }
                    donut

                    sectionAutoFocus
                    focusOnPress

                    strokeWidth={ 1 }
                    strokeColor={ colors.backgroundPrimary }
                    onPress={ (item: { label: string, value: number }) => {
                        if (categoryPressed == item.label) {
                            const totalAmount = chartPieData.reduce((sum, item) => sum + item.value, 0);
                            setAmountPressed(totalAmount);
                            setCategoryPressed(languages['total']);
                        } else {
                            setCategoryPressed(item.label);
                            setAmountPressed(item.value);
                        }
                    }}
                    
                    radius={ 80 }
                    innerRadius={ 60 }
                    innerCircleColor={ colors.backgroundPrimary }
                    centerLabelComponent={() => {
                        return (
                            <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                                <ThemedText style={ styles.data } weight='medium' numberOfLines={ 1 } adjustsFontSizeToFit>
                                    { ReadableNumber(amountPressed) }
                                    <ThemedText style={ styles.currency }  weight='regular'> { currencyInfo.symbol }</ThemedText>
                                </ThemedText>
                                <ThemedText style={ styles.category } weight='light'>{ categoryPressed }</ThemedText>
                            </View>
                        );
                    }}
                />
            </View>

            { chartBarData.length !== 0 &&
                <View style={ styles.containerBar } onLayout={ handleLayout }>
                    { containerWidth > 0 &&
                        <View style={{ height: categoriesExtent, top: -50 }}>
                            <BarChart
                                key={ `categories-${year}-${month}-${type}-${JSON.stringify(chartBarData)}` }
                                data={ chartBarData }

                                isAnimated

                                horizontal
                                disableScroll
                                width={ containerWidth - 115 }
                                
                                maxValue={ Math.max(...chartBarData.map(d => d.value), 1) }

                                spacing={ BAR_SPACING }
                                initialSpacing={ INITIAL_SPACING }
                                endSpacing={ END_SPACING }
                                barWidth={ BAR_WIDTH }
                                barBorderRadius={ 2.5 }

                                noOfSections={ 4 }
                                rulesType='solid'
                                rulesColor={ colors.chartRulesColor }
                                rulesThickness={ 1 }
                                rulesLength={ categoriesExtent - 65 }

                                xAxisThickness={ 0 }
                                yAxisThickness={ 0 }
                                yAxisLabelWidth={ Y_LABEL_WIDTH }
                                yAxisTextStyle={ styles.verticalLabelText }
                                yAxisTextNumberOfLines={ 2 }
                                xAxisLabelsVerticalShift={ 50 }
                            />
                        </View>
                    }
                </View>
            }
        </View>
    );
};

export default CategoriesCharts;

const createStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        container: {
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            rowGap: 15,
        },

        containerDonut: {
            marginHorizontal: 'auto',
        },

        containerBar: {
            backgroundColor: colors.backgroundSecondary,
            borderRadius: 10,
            marginHorizontal: Values.paddingApp,
            width: 'auto',
        },

        data: {
            fontSize: 14,
            textAlign: 'center',
            letterSpacing: 0,
        },

        currency: {
            fontSize: 11,
        },

        category: {
            fontSize: 11,
            textAlign: 'center',
        },

        horizontalLabelText: {
            color: colors.fontSecondary,
            fontSize: 8,
            textAlign: 'right',
            width: 50,
            paddingTop: 2.5,
            marginLeft: 5,
        },

        verticalLabelText: {
            color: colors.fontSecondary,
            fontSize: 10,
        },

        infoTip: {
            position: 'absolute',
            top: 5,
            right: 0,
            zIndex: 1,
        },
    }
);
