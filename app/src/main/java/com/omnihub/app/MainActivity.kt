package com.omnihub.app

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONArray
import org.json.JSONObject

private val Bg = Color(0xFF0E1621)
private val Panel = Color(0xFF17212B)
private val Panel2 = Color(0xFF202B36)
private val Blue = Color(0xFF5288C1)
private val Muted = Color(0xFF8B9BAB)

data class ChatMessage(val id: Long, val text: String, val mine: Boolean, val time: String, val reaction: String? = null)
data class ChatThread(val id: Long, val name: String, val initials: String, val color: Color, val online: Boolean, val messages: List<ChatMessage>, val pinned: Boolean = false, val archived: Boolean = false, val muted: Boolean = false)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { OmniHubMessaging(this) }
    }
}

private fun initialThreads() = listOf(
    ChatThread(1, "Mika Santos", "MS", Color(0xFF3978A8), true, listOf(
        ChatMessage(1, "Hey! How's the new project going?", false, "09:41"),
        ChatMessage(2, "It's coming together. I'll show you soon.", true, "09:43")
    )),
    ChatThread(2, "OmniHub Team", "OH", Color(0xFF7657A6), false, listOf(
        ChatMessage(3, "Welcome to the workspace 👋", false, "Yesterday")
    )),
    ChatThread(3, "Jamie Rivera", "JR", Color(0xFF39866F), false, listOf(
        ChatMessage(4, "Sent you the files.", false, "Mon")
    )),
    ChatThread(4, "Saved Messages", "★", Color(0xFF397F9E), false, listOf(
        ChatMessage(5, "Your private notes live here.", false, "Sun")
    ))
)

private fun loadThreads(context: Context): List<ChatThread> {
    return try {
        val raw = context.getSharedPreferences("omnihub_local", Context.MODE_PRIVATE).getString("threads", null) ?: return initialThreads()
        val arr = JSONArray(raw)
        (0 until arr.length()).map { i ->
            val o = arr.getJSONObject(i)
            val msgs = o.getJSONArray("messages")
            ChatThread(o.getLong("id"), o.getString("name"), o.getString("initials"), Color(o.getLong("color")), o.getBoolean("online"),
                (0 until msgs.length()).map { j ->
                    val m = msgs.getJSONObject(j)
                    ChatMessage(m.getLong("id"), m.getString("text"), m.getBoolean("mine"), m.getString("time"), if (m.isNull("reaction")) null else m.optString("reaction"))
                }, o.optBoolean("pinned", false), o.optBoolean("archived", false), o.optBoolean("muted", false))
        }
    } catch (_: Exception) { initialThreads() }
}

private fun saveThreads(context: Context, threads: List<ChatThread>) {
    val arr = JSONArray()
    threads.forEach { thread ->
        val msgs = JSONArray()
        thread.messages.forEach { m -> msgs.put(JSONObject().put("id", m.id).put("text", m.text).put("mine", m.mine).put("time", m.time).put("reaction", m.reaction)) }
        arr.put(JSONObject().put("id", thread.id).put("name", thread.name).put("initials", thread.initials)
            .put("color", thread.color.value.toLong()).put("online", thread.online).put("messages", msgs).put("pinned", thread.pinned).put("archived", thread.archived).put("muted", thread.muted))
    }
    context.getSharedPreferences("omnihub_local", Context.MODE_PRIVATE).edit().putString("threads", arr.toString()).apply()
}

@Composable
private fun OmniHubMessaging(context: Context) {
    var threads by remember { mutableStateOf(loadThreads(context)) }
    var selectedId by remember { mutableStateOf<Long?>(null) }
    var tab by remember { mutableStateOf("Chats") }
    var query by remember { mutableStateOf("") }
    var draft by remember { mutableStateOf("") }
    var actionMessage by remember { mutableStateOf<ChatMessage?>(null) }
    var editingMessage by remember { mutableStateOf<ChatMessage?>(null) }
    var editText by remember { mutableStateOf("") }
    var actionThread by remember { mutableStateOf<ChatThread?>(null) }
    var showArchived by remember { mutableStateOf(false) }
    val clipboard = LocalClipboardManager.current
    val selected = threads.firstOrNull { it.id == selectedId }

    MaterialTheme(colorScheme = darkColorScheme(primary = Blue, background = Bg, surface = Panel)) {
        Surface(Modifier.fillMaxSize(), color = Bg) {
            if (selected != null) {
                Column(Modifier.fillMaxSize()) {
                    Row(Modifier.fillMaxWidth().background(Panel).padding(horizontal = 12.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                        IconButton(onClick = { selectedId = null }) { Icon(Icons.Default.ArrowBack, "Back", tint = Color.White) }
                        Avatar(selected.initials, selected.color, 42)
                        Spacer(Modifier.width(10.dp))
                        Column(Modifier.weight(1f)) {
                            Text(selected.name, color = Color.White, fontWeight = FontWeight.SemiBold)
                            Text(if (selected.online) "online" else "last seen recently", color = Muted, fontSize = 12.sp)
                        }
                        IconButton(onClick = {}) { Icon(Icons.Default.Call, "Call", tint = Muted) }
                        IconButton(onClick = {}) { Icon(Icons.Default.MoreVert, "More", tint = Muted) }
                    }
                    LazyColumn(Modifier.weight(1f).fillMaxWidth().padding(horizontal = 12.dp), reverseLayout = false, contentPadding = PaddingValues(vertical = 14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(selected.messages, key = { it.id }) { msg ->
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = if (msg.mine) Arrangement.End else Arrangement.Start) {
                                Column(Modifier.widthIn(max = 300.dp).clip(RoundedCornerShape(16.dp)).background(if (msg.mine) Color(0xFF2B5278) else Panel2).combinedClickable(onClick = {}, onLongClick = { actionMessage = msg }).padding(horizontal = 13.dp, vertical = 9.dp)) {
                                    Text(msg.text, color = Color.White, fontSize = 15.sp)
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Text(msg.time, color = Color(0xFFB6C7D7), fontSize = 10.sp)
                                        if (msg.reaction != null) Text("  " + msg.reaction, fontSize = 12.sp)
                                    }
                                }
                            }
                        }
                    }
                    Row(Modifier.fillMaxWidth().background(Panel).padding(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        IconButton(onClick = {}) { Icon(Icons.Default.AttachFile, "Attach", tint = Muted) }
                        Box(Modifier.weight(1f).clip(RoundedCornerShape(22.dp)).background(Panel2).padding(horizontal = 15.dp, vertical = 12.dp)) {
                            if (draft.isEmpty()) Text("Message", color = Muted)
                            BasicTextField(value = draft, onValueChange = { draft = it }, modifier = Modifier.fillMaxWidth(), textStyle = androidx.compose.ui.text.TextStyle(color = Color.White, fontSize = 15.sp))
                        }
                        IconButton(onClick = {
                            val text = draft.trim()
                            if (text.isNotEmpty()) {
                                val updated = threads.map { t -> if (t.id == selected.id) t.copy(messages = t.messages + ChatMessage(System.currentTimeMillis(), text, true, java.text.SimpleDateFormat("HH:mm", java.util.Locale.getDefault()).format(java.util.Date()))) else t }
                                threads = updated
                                saveThreads(context, updated)
                                draft = ""
                            }
                        }) { Icon(Icons.Default.Send, "Send", tint = Blue) }
                    }
                }
                if (actionMessage != null) {
                    val target = actionMessage!!
                    AlertDialog(onDismissRequest = { actionMessage = null }, containerColor = Panel,
                        title = { Text("Message actions", color = Color.White) },
                        text = { Column {
                            Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                                listOf("👍", "❤️", "😂", "😮", "😢").forEach { emoji ->
                                    TextButton(onClick = {
                                        val changed = threads.map { t -> if (t.id == selected.id) t.copy(messages = t.messages.map { m -> if (m.id == target.id) m.copy(reaction = if (m.reaction == emoji) null else emoji) else m }) else t }
                                        threads = changed; saveThreads(context, changed); actionMessage = null
                                    }) { Text(emoji) }
                                }
                            }
                            TextButton(onClick = { clipboard.setText(AnnotatedString(target.text)); actionMessage = null }) { Text("Copy message") }
                            TextButton(onClick = { draft = "↪ " + target.text + "\n"; actionMessage = null }) { Text("Reply") }
                            TextButton(onClick = {
                                val destination = threads.firstOrNull { it.name == "Saved Messages" }
                                if (destination != null) {
                                    val changed = threads.map { t -> if (t.id == destination.id) t.copy(messages = t.messages + target.copy(id = System.currentTimeMillis(), mine = true, time = "Forwarded")) else t }
                                    threads = changed; saveThreads(context, changed)
                                }
                                actionMessage = null
                            }) { Text("Forward to Saved Messages") }
                            if (target.mine) TextButton(onClick = { editingMessage = target; editText = target.text; actionMessage = null }) { Text("Edit message") }
                            TextButton(onClick = {
                                val changed = threads.map { t -> if (t.id == selected.id) t.copy(messages = t.messages.filterNot { it.id == target.id }) else t }
                                threads = changed; saveThreads(context, changed); actionMessage = null
                            }) { Text("Delete message", color = Color(0xFFFF7777)) }
                        } },
                        confirmButton = { TextButton(onClick = { actionMessage = null }) { Text("Close") } })
                }
                if (editingMessage != null) {
                    AlertDialog(onDismissRequest = { editingMessage = null }, containerColor = Panel,
                        title = { Text("Edit message", color = Color.White) },
                        text = { OutlinedTextField(value = editText, onValueChange = { editText = it }, label = { Text("Message") }) },
                        confirmButton = { TextButton(onClick = {
                            val changed = threads.map { t -> if (t.id == selected.id) t.copy(messages = t.messages.map { m -> if (m.id == editingMessage!!.id) m.copy(text = editText.trim()) else m }) else t }
                            threads = changed; saveThreads(context, changed); editingMessage = null
                        }) { Text("Save") } },
                        dismissButton = { TextButton(onClick = { editingMessage = null }) { Text("Cancel") } })
                }
            } else {
                Column(Modifier.fillMaxSize()) {
                    Row(Modifier.fillMaxWidth().background(Panel).padding(start = 18.dp, end = 8.dp, top = 16.dp, bottom = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text("OMNIHUB", color = Blue, fontSize = 12.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                            Text(tab, color = Color.White, fontSize = 25.sp, fontWeight = FontWeight.Bold)
                        }
                        IconButton(onClick = {}) { Icon(Icons.Default.Edit, "New message", tint = Color.White) }
                        IconButton(onClick = {}) { Icon(Icons.Default.MoreVert, "Menu", tint = Color.White) }
                    }
                    if (tab == "Chats") {
                        Row(Modifier.padding(horizontal = 14.dp, vertical = 12.dp).fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(Panel2).padding(horizontal = 12.dp, vertical = 11.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.Search, null, tint = Muted)
                            Spacer(Modifier.width(9.dp))
                            Box(Modifier.weight(1f)) {
                                if (query.isEmpty()) Text("Search chats", color = Muted)
                                BasicTextField(query, { query = it }, modifier = Modifier.fillMaxWidth(), textStyle = androidx.compose.ui.text.TextStyle(color = Color.White))
                            }
                            if (query.isNotEmpty()) Icon(Icons.Default.Close, "Clear", tint = Muted, modifier = Modifier.clickable { query = "" })
                        }
                        Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            FilterChip(selected = !showArchived, onClick = { showArchived = false }, label = { Text("All chats") })
                            FilterChip(selected = showArchived, onClick = { showArchived = true }, label = { Text("Archived") })
                        }
                        LazyColumn(Modifier.weight(1f)) {
                            items(threads.filter { it.archived == showArchived && (it.name.contains(query, true) || it.messages.any { m -> m.text.contains(query, true) }) }.sortedByDescending { it.pinned }, key = { it.id }) { thread ->
                                Row(Modifier.fillMaxWidth().combinedClickable(onClick = { selectedId = thread.id }, onLongClick = { actionThread = thread }).padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Avatar(thread.initials, thread.color, 52)
                                    Spacer(Modifier.width(13.dp))
                                    Column(Modifier.weight(1f)) {
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Text(thread.name, color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                                            if (thread.pinned) Icon(Icons.Default.PushPin, null, tint = Blue, modifier = Modifier.padding(start = 5.dp).size(13.dp))
                                            if (thread.muted) Icon(Icons.Default.NotificationsOff, null, tint = Muted, modifier = Modifier.padding(start = 4.dp).size(13.dp))
                                        }
                                        Text(thread.messages.lastOrNull()?.text ?: "No messages yet", color = Muted, fontSize = 13.sp, maxLines = 1)
                                    }
                                    Text(thread.messages.lastOrNull()?.time ?: "", color = Muted, fontSize = 11.sp)
                                }
                                HorizontalDivider(color = Color(0xFF202B36), thickness = 0.6.dp)
                            }
                        }
                    }
                    if (actionThread != null) {
                        val target = actionThread!!
                        AlertDialog(onDismissRequest = { actionThread = null }, containerColor = Panel,
                            title = { Text(target.name, color = Color.White) },
                            text = { Column {
                                TextButton(onClick = {
                                    val changed = threads.map { t -> if (t.id == target.id) t.copy(pinned = !t.pinned) else t }
                                    threads = changed; saveThreads(context, changed); actionThread = null
                                }) { Text(if (target.pinned) "Unpin chat" else "Pin chat") }
                                TextButton(onClick = {
                                    val changed = threads.map { t -> if (t.id == target.id) t.copy(archived = !t.archived) else t }
                                    threads = changed; saveThreads(context, changed); actionThread = null
                                }) { Text(if (target.archived) "Unarchive chat" else "Archive chat") }
                                TextButton(onClick = {
                                    val changed = threads.map { t -> if (t.id == target.id) t.copy(muted = !t.muted) else t }
                                    threads = changed; saveThreads(context, changed); actionThread = null
                                }) { Text(if (target.muted) "Unmute notifications" else "Mute notifications") }
                            } },
                            confirmButton = { TextButton(onClick = { actionThread = null }) { Text("Close") } })
                    }
                    } else {
                        Column(Modifier.weight(1f).fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
                            Icon(when (tab) { "Contacts" -> Icons.Default.Contacts; "Calls" -> Icons.Default.Call; else -> Icons.Default.Settings }, null, tint = Blue, modifier = Modifier.size(42.dp))
                            Spacer(Modifier.height(12.dp))
                            Text(when (tab) { "Contacts" -> "Your contacts"; "Calls" -> "Recent calls"; else -> "OmniHub settings" }, color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 19.sp)
                            Text(when (tab) { "Contacts" -> "Contact syncing will be added in a later milestone."; "Calls" -> "Calling requires a connected calling service."; else -> "Dark appearance is enabled." }, color = Muted, fontSize = 13.sp)
                        }
                    }
                    NavigationBar(containerColor = Panel) {
                        listOf("Chats" to Icons.Default.Chat, "Contacts" to Icons.Default.Contacts, "Calls" to Icons.Default.Call, "Settings" to Icons.Default.Settings).forEach { (label, icon) ->
                            NavigationBarItem(selected = tab == label, onClick = { tab = label }, icon = { Icon(icon, null) }, label = { Text(label) }, colors = NavigationBarItemDefaults.colors(selectedIconColor = Blue, selectedTextColor = Blue, unselectedIconColor = Muted, unselectedTextColor = Muted, indicatorColor = Panel2))
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun Avatar(initials: String, color: Color, size: Int) {
    Box(Modifier.size(size.dp).clip(CircleShape).background(color), contentAlignment = Alignment.Center) {
        Text(initials, color = Color.White, fontWeight = FontWeight.Bold, fontSize = (size / 3.2f).sp)
    }
}
