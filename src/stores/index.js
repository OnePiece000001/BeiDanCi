// 1. **State (状态)**：相当于组件的 `data`。存数据的地方（比如：单词列表、用户等级）。
// 2. **Getters (计算属性)**：相当于组件的 `computed`。基于 State 算出来的数据（比如：已掌握单词的数量）。
// 3. **Actions (动作)**：相当于组件的 `methods`。修改数据的方法（比如：添加单词、打卡）。
state: () => ({
    wordList: [],
    userLevel: 0
})
getters: {
    getWordList: (state) => {return state.wordList}
    getUserLevel: (state) => {return state.userLevel}
}
actions: {
    addWord: (newWord) => { 
        this.words.push(newWord)
    }
}

