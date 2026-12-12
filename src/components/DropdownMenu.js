import React, { useState } from 'react';
import { Modal, Text, TouchableOpacity, View, FlatList, Pressable } from 'react-native';
import { COLORS } from '../styles';

// زر يفتح قائمة منسدلة (Modal) للاختيار
export default function DropdownMenu({ label, value, options, onSelect, style }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <>
      <TouchableOpacity
        onPress={() => setOpen(true)}
        activeOpacity={0.8}
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: COLORS.cardBackground,
            borderWidth: 1,
            borderColor: COLORS.border,
            borderRadius: 10,
            paddingHorizontal: 14,
            paddingVertical: 10,
          },
          style,
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ color: COLORS.textMuted, fontSize: 10 }}>{label}</Text>
          <Text numberOfLines={1} style={{ color: COLORS.textMain, fontWeight: 'bold', fontSize: 13 }}>
            {selected ? selected.label : String(value)}
          </Text>
        </View>
        <Text style={{ color: COLORS.textAccent, marginLeft: 8, fontSize: 14 }}>▾</Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        {/* الضغط خارج القائمة يسكرها */}
        <Pressable
          onPress={() => setOpen(false)}
          style={{ flex: 1, backgroundColor: '#000000aa', justifyContent: 'center', padding: 24 }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: COLORS.cardBackground,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: COLORS.border,
              maxHeight: '70%',
              paddingVertical: 8,
            }}
          >
            <Text
              style={{
                color: COLORS.textAccent,
                fontWeight: 'bold',
                fontSize: 15,
                paddingHorizontal: 18,
                paddingVertical: 10,
              }}
            >
              {label}
            </Text>

            <FlatList
              data={options}
              keyExtractor={(o) => String(o.value)}
              renderItem={({ item }) => {
                const active = item.value === value;
                return (
                  <TouchableOpacity
                    onPress={() => {
                      onSelect(item.value);
                      setOpen(false);
                    }}
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingHorizontal: 18,
                      paddingVertical: 14,
                      backgroundColor: active ? '#8b5cf61f' : 'transparent',
                    }}
                  >
                    <Text
                      style={{
                        color: active ? COLORS.textAccent : COLORS.textMain,
                        fontWeight: active ? 'bold' : 'normal',
                        fontSize: 14,
                        flex: 1,
                      }}
                    >
                      {item.label}
                    </Text>
                    {active ? <Text style={{ color: COLORS.textAccent, fontSize: 16 }}>✓</Text> : null}
                  </TouchableOpacity>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}