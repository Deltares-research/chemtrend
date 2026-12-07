import { visualizationComponents } from '@/utils/colors'
import _ from 'lodash'

const zip = (a1, a2) => a1.map((x, i) => [x, a2[i]])

export function LocationTemplate (trendData, selectedColor) {
  const zippedMetingData = zip(trendData.x_value, trendData.y_value_meting)
  const color = _.get(visualizationComponents[trendData.trend_direction], 'color', visualizationComponents.downwards.color)

  return {
    title: {
      text: trendData.title,
      subtext: `${trendData.subtitle_1}\n${trendData.subtitle_2}`,
      left: 'center',
      textStyle: {
        fontSize: 17
      },
      subtextStyle: {
        fontSize: 12,
        lineHeight: 18
      }
    },
    animation: false,
    grid: {
      bottom: 60,
      right: 40,
      left: 40,
      top: 50
    },
    tooltip: {
      show: true
    },
    toolbox: {
      right: 10,
      feature: {
        dataZoom: {
          yAxisIndex: 'none'
        },
        restore: {},
        saveAsImage: {},
        dataView: { readOnly: false }
      }
    },
    legend: {
      show: true,
      bottom: 5,
      lineStyle: {
        symbol: 'none'
      },
      itemWidth: 70
    },
    xAxis: {
      type: 'time',
      axisLabel: {
        formatter: '{MMM}-{yyyy}',
        showMinLabel: true,
        showMaxLabel: true,
        hideOverlap: true
      },
      minInterval: 60 * 60 * 24 * 30 * 1000 // one month in milliseconds
    },
    yAxis: {
      type: 'value',
      name: `[${trendData.unit}]`
    },
    series: [
      {
        name: 'Meting',
        type: 'line',
        data: zippedMetingData,
        lineStyle: {
          color: selectedColor
        },
        symbol: 'circle',
        symbolSize: (_, params) => {
          if (trendData.point_filled === undefined) { return 4 }
          return trendData.point_filled[params.dataIndex] ? 4 : 0
        },
        itemStyle: {
          color: '#f8766d',
          borderColor: '#000000',
          borderWidth: 1
        }
      },
      createLagerDanRapportagegrens(zippedMetingData, selectedColor, trendData),
      trendData.trend_direction !== 'notrend'
        ? {
            name: 'Lowess',
            type: 'line',
            data: zip(trendData.x_value, trendData.y_value_lowess),
            lineStyle: {
              color: color
            },
            symbol: 'none',
            itemStyle: { color: 'transparent' }
          }
        : {},
      trendData.trend_direction !== 'notrend'
        ? {
            name: 'Theil Sen',
            type: 'line',
            data: zip(trendData.x_value, trendData.y_value_theil_sen),
            lineStyle: {
              color: '#FFA500',
              type: 'dashed'
            },
            symbol: 'none',
            itemStyle: { color: 'transparent' }
          }
        : {},
      createNormLine(trendData, 'h1'), // JG
      createNormLine(trendData, 'h2') // MAC
    ]
  }
}

function createLagerDanRapportagegrens (zippedMetingData, selectedColor, trendData) {
  if (trendData.point_filled === undefined || trendData.point_filled.filter(filled => !filled).length === 0) {
    return undefined
  }
  return {
    name: 'Lager dan rapportagegrens',
    type: 'line',
    data: zippedMetingData,
    itemStyle: {
      color: 'transparent',
      borderColor: '#000000',
      borderWidth: 1
    },
    lineStyle: {
      color: selectedColor
    },
    symbol: 'circle',
    showSymbol: true,
    symbolSize: (_, params) => {
      return !trendData.point_filled[params.dataIndex] ? 4 : 0
    }
  }
}

function createNormLine (trendData, normType) {
  return !_.isNil(trendData[`${normType}_value`]) && trendData.x_value.length >= 2
    ? {
        name: trendData[`${normType}_label`],
        data: zip(trendData.x_value, Array(trendData.x_value.length).fill(trendData[`${normType}_value`])),
        type: 'line',
        endLabel: {
          show: false
        },
        emphasis: {
          endLabel: {
            show: true, // Show label on hover only
            formatter: `${trendData[`${normType}_label_detail`]}: ${trendData[`${normType}_value`]} ${trendData.unit}`,
            position: 'middle'
          }
        },
        symbol: 'none',
        lineStyle: {
          color: 'black',
          type: 'dashed'
        },
        itemStyle: { color: 'transparent' }
      }
    : {}
}
